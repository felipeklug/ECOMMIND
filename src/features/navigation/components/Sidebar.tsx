'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, BarChart3, TrendingUp, Calculator, ShoppingCart, Package, Package2,
  DollarSign, CreditCard, Receipt, FileText, Truck, MapPin, Shield, Megaphone,
  MessageCircle, MessageSquare, Star, Link as LinkIcon, Store, Code, Kanban, Settings,
  User, Building, Bell, Lock, ChevronDown, ChevronRight, Menu, X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NAVIGATION_SECTIONS, type NavigationItem } from '../types'
import './sidebar-animations.css'

const iconMap = {
  LayoutDashboard, BarChart3, TrendingUp, Calculator, ShoppingCart, Package, Package2,
  DollarSign, CreditCard, Receipt, FileText, Truck, MapPin, Shield, Megaphone,
  MessageCircle, MessageSquare, Star, Link: LinkIcon, Store, Code, Kanban, Settings,
  User, Building, Bell, Lock
}

interface SidebarProps {
  isCollapsed?: boolean
  onToggle?: (collapsed: boolean) => void
}

export function Sidebar({ isCollapsed: initialCollapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<string[]>(['pricing-calculator'])
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed)
  const [isHovered, setIsHovered] = useState(false)
  const [autoCollapse, setAutoCollapse] = useState(false)

  // Sync with parent state
  useEffect(() => {
    setIsCollapsed(initialCollapsed)
  }, [initialCollapsed])

  // Auto-collapse functionality
  useEffect(() => {
    if (autoCollapse && !isHovered) {
      const newCollapsed = true
      setIsCollapsed(newCollapsed)
      onToggle?.(newCollapsed)
    } else if (autoCollapse && isHovered) {
      const newCollapsed = false
      setIsCollapsed(newCollapsed)
      onToggle?.(newCollapsed)
    }
  }, [isHovered, autoCollapse, onToggle])

  const handleToggleCollapse = () => {
    const newCollapsed = !isCollapsed
    setIsCollapsed(newCollapsed)
    setAutoCollapse(false)
    onToggle?.(newCollapsed)
  }

  const handleAutoCollapseToggle = () => {
    const newAutoCollapse = !autoCollapse
    setAutoCollapse(newAutoCollapse)
    if (newAutoCollapse) {
      const newCollapsed = true
      setIsCollapsed(newCollapsed)
      onToggle?.(newCollapsed)
    }
  }

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  const isActive = (href?: string) => {
    if (!href) return false
    return pathname === href || pathname.startsWith(href + '/')
  }

  const renderIcon = (iconName?: string) => {
    if (!iconName) return null
    const Icon = iconMap[iconName as keyof typeof iconMap]
    return Icon ? <Icon className="w-4 h-4" /> : null
  }

  // Design premium e minimalista - sem gradientes chamativos
  const getActiveStyles = () => {
    return 'bg-gray-100 text-gray-900 font-medium'
  }

  const renderBadge = (badge?: string | number) => {
    if (!badge) return null

    const variant = typeof badge === 'string'
      ? badge === 'CONNECTED' ? 'success'
        : badge === 'LOW' ? 'warning'
        : 'default'
      : 'default'

    return (
      <Badge
        variant={variant}
        className="nav-badge text-xs"
      >
        {badge}
      </Badge>
    )
  }

  const renderNavigationItem = (item: NavigationItem, level = 0, sectionId?: string) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.includes(item.id)
    const itemIsActive = isActive(item.href)

    return (
      <div key={item.id}>
        {item.href ? (
          <Link
            href={item.href}
            className={cn(
              'nav-item group flex items-center gap-3 px-3 py-3 text-sm transition-all duration-300 rounded-lg relative',
              level > 0 && 'ml-6 pl-6 border-l-2 border-gray-200',
              itemIsActive
                ? 'active text-gray-900 font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            <div
              className={cn(
                'nav-icon',
                itemIsActive ? 'text-slate-600' : 'text-slate-400'
              )}
            >
              {renderIcon(item.icon)}
            </div>
            {!isCollapsed && (
              <>
                <span className="flex-1 relative z-10">{item.label}</span>
                {renderBadge(item.badge)}
              </>
            )}
          </Link>
        ) : (
          <button
            onClick={() => hasChildren && toggleExpanded(item.id)}
            className={cn(
              'nav-item group flex items-center gap-3 px-3 py-2 text-sm w-full rounded text-left',
              'text-slate-600',
              level > 0 && 'ml-4 pl-4'
            )}
          >
            <div className="nav-icon text-slate-400">
              {renderIcon(item.icon)}
            </div>
            {!isCollapsed && (
              <>
                <span className="flex-1">{item.label}</span>
                {renderBadge(item.badge)}
                {hasChildren && (
                  <ChevronRight className={cn(
                    "w-3 h-3 text-slate-400 transition-transform duration-150",
                    isExpanded && "rotate-90"
                  )} />
                )}
              </>
            )}
          </button>
        )}

        {hasChildren && !isCollapsed && isExpanded && (
          <div className="mt-1 space-y-0.5">
            {item.children?.map(child => renderNavigationItem(child, level + 1, sectionId))}
          </div>
        )}
      </div>
    )
  }

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="sidebar-container h-full flex flex-col relative sidebar-transition"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Toggle Button */}
      <div className="absolute -right-3 top-6 z-10">
        <Button
          variant="outline"
          size="sm"
          onClick={handleToggleCollapse}
          className="w-6 h-6 p-0 rounded-full bg-white shadow-md border-gray-300 hover:bg-gray-50"
        >
          {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3 rotate-90" />}
        </Button>
      </div>

      {/* Auto-collapse Toggle */}
      {!isCollapsed && (
        <div className="absolute top-6 right-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleAutoCollapseToggle}
            className={cn(
              "w-6 h-6 p-0 rounded-full transition-all duration-200",
              autoCollapse ? "bg-blue-100 text-blue-600" : "text-gray-400 hover:text-gray-600"
            )}
            title={autoCollapse ? "Desabilitar auto-colapso" : "Habilitar auto-colapso"}
          >
            <Menu className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Logo */}
      <div className="logo-area p-4">
        <div className="flex items-center gap-3">
          <div className="logo-icon w-7 h-7 rounded flex items-center justify-center">
            <span className="text-white font-medium text-sm">E</span>
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="font-medium text-base text-slate-700">
                ECOMMIND
              </h1>
              <p className="text-xs text-slate-500">Business Intelligence</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-4 sidebar-scroll">
        <div className="space-y-6">
          {NAVIGATION_SECTIONS.map((section, index) => {
            const hasActiveItem = section.items.some(item =>
              item.href ? isActive(item.href) :
              item.children?.some(child => child.href && isActive(child.href))
            )

            return (
              <div key={section.id}>
                {/* Section Label */}
                {!isCollapsed && section.label && (
                  <div className="section-header">
                    <h3>{section.label}</h3>
                  </div>
                )}

                <div className="space-y-0.5">
                  {section.items.map(item => renderNavigationItem(item, 0, section.id))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* User Profile */}
      <div className="user-profile p-3">
        <div className="flex items-center gap-2 p-2 rounded cursor-pointer">
          <div className="w-6 h-6 bg-slate-400 rounded-full flex items-center justify-center">
            <User className="w-3 h-3 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-700 truncate">
                João Silva
              </p>
              <p className="text-xs text-slate-500 truncate">Admin</p>
            </div>
          )}
          {!isCollapsed && (
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
          )}
        </div>
      </div>
    </motion.aside>
  )
}
