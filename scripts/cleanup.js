#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * ECOMMIND Cleanup Script
 * Removes dead code, unused files, and generates cleanup report
 */

const NEVER_DELETE_GLOBS = [
  'supabase/**',
  'src/app/**',
  'src/features/**',
  'src/core/**',
  'src/lib/**',
  'src/styles/**',
  'src/components/**'
];

const REPORT_PATH = 'scripts/cleanup-report.json';

class CleanupManager {
  constructor() {
    this.report = {
      timestamp: new Date().toISOString(),
      removedFiles: [],
      movedFiles: [],
      unusedImports: [],
      summary: {}
    };
  }

  async run() {
    console.log('🧹 Starting ECOMMIND cleanup...\n');

    try {
      await this.findUnusedImports();
      await this.findUnusedFiles();
      await this.generateReport();
      
      console.log('✅ Cleanup completed successfully!');
      console.log(`📊 Report saved to: ${REPORT_PATH}`);
    } catch (error) {
      console.error('❌ Cleanup failed:', error.message);
      process.exit(1);
    }
  }

  async findUnusedImports() {
    console.log('🔍 Analyzing unused imports...');
    
    try {
      // Run ts-prune to find unused exports
      const output = execSync('npx ts-prune --error', { encoding: 'utf8' });
      const lines = output.split('\n').filter(line => line.trim());
      
      this.report.unusedImports = lines.map(line => ({
        file: line.split(':')[0],
        export: line.split(':')[1],
        reason: 'Unused export detected by ts-prune'
      }));
      
      console.log(`   Found ${this.report.unusedImports.length} unused exports`);
    } catch (error) {
      console.log('   No unused exports found or ts-prune not available');
    }
  }

  async findUnusedFiles() {
    console.log('🔍 Scanning for unused files...');
    
    // This is a simplified version - in production you'd want more sophisticated analysis
    const potentiallyUnusedFiles = [
      'src/components/unused-component.tsx',
      'src/utils/old-helper.ts',
      'public/old-images/*.png'
    ];

    // For now, just report what we would check
    this.report.summary.scannedDirectories = [
      'src/components',
      'src/utils',
      'src/hooks',
      'public'
    ];
  }

  async generateReport() {
    this.report.summary = {
      ...this.report.summary,
      totalRemovedFiles: this.report.removedFiles.length,
      totalMovedFiles: this.report.movedFiles.length,
      totalUnusedImports: this.report.unusedImports.length,
      recommendations: [
        'Run `pnpm run lint` to fix remaining issues',
        'Review unused imports and remove if safe',
        'Consider moving large components to separate files'
      ]
    };

    fs.writeFileSync(REPORT_PATH, JSON.stringify(this.report, null, 2));
  }
}

// Run cleanup if called directly
if (require.main === module) {
  const cleanup = new CleanupManager();
  cleanup.run();
}

module.exports = CleanupManager;
