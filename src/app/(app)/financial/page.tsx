'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DollarSign, TrendingUp, CreditCard, Receipt } from 'lucide-react'

export default function FinancialOverviewPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Overview</h1>
        <p className="text-gray-600">Monitor your cash flow and financial health</p>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">R$ 45,230</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+8.2%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 89,450</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receivables</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 23,180</div>
            <p className="text-xs text-muted-foreground">
              Next 7 days: R$ 8,500
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">R$ 34,720</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">+3%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Projection */}
      <Card>
        <CardHeader>
          <CardTitle>Cash Flow Projection</CardTitle>
          <CardDescription>Next 30 days financial forecast</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Today</p>
                <p className="text-sm text-gray-600">Expected inflow</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">+R$ 8,500</p>
                <Badge variant="default">Confirmed</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Next 7 days</p>
                <p className="text-sm text-gray-600">Projected balance</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">+R$ 45,200</p>
                <Badge variant="secondary">Projected</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Next 30 days</p>
                <p className="text-sm text-gray-600">Estimated balance</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">+R$ 156,800</p>
                <Badge variant="outline">Estimated</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Income</CardTitle>
            <CardDescription>Latest receivables</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">Sales settlement</p>
                </div>
                <span className="font-medium text-green-600">+R$ 7,200</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">Weekly payment</p>
                </div>
                <span className="font-medium text-green-600">+R$ 3,100</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Site Próprio</p>
                  <p className="text-sm text-gray-600">Direct sales</p>
                </div>
                <span className="font-medium text-green-600">+R$ 2,150</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Expenses</CardTitle>
            <CardDescription>Bills due this week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Supplier Payment</p>
                  <p className="text-sm text-gray-600">Due in 2 days</p>
                </div>
                <span className="font-medium text-red-600">-R$ 15,000</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Office Rent</p>
                  <p className="text-sm text-gray-600">Due in 5 days</p>
                </div>
                <span className="font-medium text-red-600">-R$ 3,500</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Marketing Ads</p>
                  <p className="text-sm text-gray-600">Due in 7 days</p>
                </div>
                <span className="font-medium text-red-600">-R$ 2,800</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
