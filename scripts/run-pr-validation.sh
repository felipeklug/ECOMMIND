#!/bin/bash

# ECOMMIND PR Validation Runner
# Executes complete PR validation pipeline

set -e

echo "🚀 Starting ECOMMIND PR Validation Pipeline"
echo "============================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run from project root."
    exit 1
fi

# Check if design system files exist
if [ ! -f "scripts/design-export/design-system.json" ]; then
    print_error "Design system files not found. Please run design export first."
    exit 1
fi

print_status "Checking prerequisites..."

# Check Node.js and npm
if ! command -v node &> /dev/null; then
    print_error "Node.js is required but not installed."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    print_error "npm is required but not installed."
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
fi

# Create reports directory
mkdir -p scripts/reports/prs

print_status "Running TypeScript compilation check..."
if npx tsc --noEmit; then
    print_success "TypeScript compilation passed"
else
    print_error "TypeScript compilation failed"
    exit 1
fi

print_status "Running ESLint..."
if npx eslint src --ext .ts,.tsx --max-warnings 0; then
    print_success "ESLint passed"
else
    print_error "ESLint failed"
    exit 1
fi

print_status "Building Next.js application..."
if npm run build; then
    print_success "Next.js build passed"
else
    print_error "Next.js build failed"
    exit 1
fi

print_status "Starting development server for tests..."
npm run dev &
DEV_PID=$!

# Wait for server to start
sleep 10

# Function to cleanup on exit
cleanup() {
    print_status "Cleaning up..."
    kill $DEV_PID 2>/dev/null || true
    wait $DEV_PID 2>/dev/null || true
}
trap cleanup EXIT

print_status "Running Playwright smoke tests..."
if npx playwright test --config=playwright.smoke.config.ts; then
    print_success "Playwright smoke tests passed"
else
    print_error "Playwright smoke tests failed"
    exit 1
fi

print_status "Building Storybook..."
if npm run build-storybook; then
    print_success "Storybook build passed"
else
    print_warning "Storybook build failed (non-blocking)"
fi

# Run Chromatic if token is available
if [ -n "$CHROMATIC_PROJECT_TOKEN" ]; then
    print_status "Running Chromatic visual regression tests..."
    if npx chromatic --project-token=$CHROMATIC_PROJECT_TOKEN --exit-zero-on-changes; then
        print_success "Chromatic tests passed"
    else
        print_warning "Chromatic tests failed (non-blocking)"
    fi
else
    print_warning "CHROMATIC_PROJECT_TOKEN not set, skipping visual regression tests"
fi

print_status "Running PR validation script..."
if npx tsx scripts/validate-all-prs.ts; then
    print_success "PR validation passed"
else
    print_error "PR validation failed"
    exit 1
fi

print_status "Generating final report..."

# Check if reports were generated
if [ -f "scripts/reports/validate-all-prs.report.json" ]; then
    print_success "Validation reports generated successfully"
    
    # Extract summary information
    TOTAL_PRS=$(jq '.totalPRs' scripts/reports/validate-all-prs.report.json)
    PASSED_PRS=$(jq '.passedPRs' scripts/reports/validate-all-prs.report.json)
    AVERAGE_SCORE=$(jq '.averageScore' scripts/reports/validate-all-prs.report.json)
    
    echo ""
    echo "📊 VALIDATION SUMMARY"
    echo "===================="
    echo "Total PRs: $TOTAL_PRS"
    echo "Passed PRs: $PASSED_PRS"
    echo "Average Score: $AVERAGE_SCORE/100"
    echo ""
    
    # Show deploy decisions
    DEPLOY_COUNT=$(jq '.deployDecisions.deploy' scripts/reports/validate-all-prs.report.json)
    BLOCKED_COUNT=$(jq '.deployDecisions.blocked' scripts/reports/validate-all-prs.report.json)
    NO_DEPLOY_COUNT=$(jq '.deployDecisions.noDeployRequired' scripts/reports/validate-all-prs.report.json)
    
    echo "🚀 DEPLOY DECISIONS"
    echo "=================="
    echo "✅ Deploy: $DEPLOY_COUNT"
    echo "🚫 Blocked: $BLOCKED_COUNT"
    echo "⏭️  No Deploy Required: $NO_DEPLOY_COUNT"
    echo ""
    
    if [ "$BLOCKED_COUNT" -gt 0 ]; then
        print_error "Some PRs are blocked from deployment"
        echo "Check scripts/reports/validate-all-prs.summary.md for details"
        exit 1
    else
        print_success "All PRs passed validation!"
    fi
else
    print_error "Validation reports not generated"
    exit 1
fi

print_success "PR validation pipeline completed successfully! 🎉"
echo ""
echo "📋 Reports available at:"
echo "  - scripts/reports/validate-all-prs.report.json"
echo "  - scripts/reports/validate-all-prs.summary.md"
echo "  - scripts/reports/prs/ (individual PR reports)"
echo ""
echo "Next steps:"
echo "  1. Review any warnings or recommendations"
echo "  2. Fix any issues identified"
echo "  3. Re-run validation if needed"
echo "  4. Proceed with deployment if all checks pass"
