'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Building, Save, MapPin, Phone, Mail } from 'lucide-react'
import Link from 'next/link'

export default function CompanyPage() {
  const [company, setCompany] = useState({
    name: 'Minha Empresa Ltda',
    cnpj: '12.345.678/0001-90',
    ie: '123.456.789.012',
    email: 'contato@minhaempresa.com',
    phone: '+55 11 99999-9999',
    website: 'https://minhaempresa.com',
    address: {
      street: 'Rua das Empresas, 123',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234-567'
    },
    business: {
      segment: 'E-commerce',
      founded: '2020',
      employees: '10-50',
      revenue: 'R$ 1M - R$ 5M'
    }
  })

  const [isEditing, setIsEditing] = useState(false)

  const handleSave = () => {
    // Aqui você salvaria os dados
    console.log('Salvando dados da empresa:', company)
    setIsEditing(false)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/settings">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Dados da Empresa</h1>
          <p className="text-gray-600">Gerencie as informações da sua empresa</p>
        </div>
        <Button onClick={() => setIsEditing(!isEditing)} variant="outline">
          {isEditing ? 'Cancelar' : 'Editar'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              Informações Básicas
            </CardTitle>
            <CardDescription>Dados principais da empresa</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="companyName">Razão Social</Label>
              <Input
                id="companyName"
                value={company.name}
                onChange={(e) => setCompany({...company, name: e.target.value})}
                disabled={!isEditing}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input
                  id="cnpj"
                  value={company.cnpj}
                  onChange={(e) => setCompany({...company, cnpj: e.target.value})}
                  disabled={!isEditing}
                />
              </div>

              <div>
                <Label htmlFor="ie">Inscrição Estadual</Label>
                <Input
                  id="ie"
                  value={company.ie}
                  onChange={(e) => setCompany({...company, ie: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">E-mail Corporativo</Label>
              <Input
                id="email"
                type="email"
                value={company.email}
                onChange={(e) => setCompany({...company, email: e.target.value})}
                disabled={!isEditing}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  value={company.phone}
                  onChange={(e) => setCompany({...company, phone: e.target.value})}
                  disabled={!isEditing}
                />
              </div>

              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={company.website}
                  onChange={(e) => setCompany({...company, website: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Endereço
            </CardTitle>
            <CardDescription>Localização da empresa</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="street">Endereço</Label>
              <Input
                id="street"
                value={company.address.street}
                onChange={(e) => setCompany({
                  ...company, 
                  address: {...company.address, street: e.target.value}
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="neighborhood">Bairro</Label>
                <Input
                  id="neighborhood"
                  value={company.address.neighborhood}
                  onChange={(e) => setCompany({
                    ...company, 
                    address: {...company.address, neighborhood: e.target.value}
                  })}
                  disabled={!isEditing}
                />
              </div>

              <div>
                <Label htmlFor="zipCode">CEP</Label>
                <Input
                  id="zipCode"
                  value={company.address.zipCode}
                  onChange={(e) => setCompany({
                    ...company, 
                    address: {...company.address, zipCode: e.target.value}
                  })}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  value={company.address.city}
                  onChange={(e) => setCompany({
                    ...company, 
                    address: {...company.address, city: e.target.value}
                  })}
                  disabled={!isEditing}
                />
              </div>

              <div>
                <Label htmlFor="state">Estado</Label>
                <Input
                  id="state"
                  value={company.address.state}
                  onChange={(e) => setCompany({
                    ...company, 
                    address: {...company.address, state: e.target.value}
                  })}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Business Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações do Negócio</CardTitle>
          <CardDescription>Dados sobre o segmento e porte da empresa</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="segment">Segmento</Label>
              <Input
                id="segment"
                value={company.business.segment}
                onChange={(e) => setCompany({
                  ...company, 
                  business: {...company.business, segment: e.target.value}
                })}
                disabled={!isEditing}
              />
            </div>

            <div>
              <Label htmlFor="founded">Ano de Fundação</Label>
              <Input
                id="founded"
                value={company.business.founded}
                onChange={(e) => setCompany({
                  ...company, 
                  business: {...company.business, founded: e.target.value}
                })}
                disabled={!isEditing}
              />
            </div>

            <div>
              <Label htmlFor="employees">Funcionários</Label>
              <Input
                id="employees"
                value={company.business.employees}
                onChange={(e) => setCompany({
                  ...company, 
                  business: {...company.business, employees: e.target.value}
                })}
                disabled={!isEditing}
              />
            </div>

            <div>
              <Label htmlFor="revenue">Faturamento Anual</Label>
              <Input
                id="revenue"
                value={company.business.revenue}
                onChange={(e) => setCompany({
                  ...company, 
                  business: {...company.business, revenue: e.target.value}
                })}
                disabled={!isEditing}
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-2 pt-6">
              <Button onClick={handleSave} className="flex-1">
                <Save className="w-4 h-4 mr-2" />
                Salvar Alterações
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Company Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Building className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">4</p>
                <p className="text-sm text-gray-600">Anos de Operação</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Phone className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">15</p>
                <p className="text-sm text-gray-600">Funcionários</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Mail className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">5</p>
                <p className="text-sm text-gray-600">Marketplaces</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Legal Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Documentos Legais</CardTitle>
          <CardDescription>Certificados e documentações da empresa</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Contrato Social</p>
                <p className="text-sm text-gray-600">Última atualização: 15/03/2023</p>
              </div>
              <Button variant="outline" size="sm">
                Visualizar
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Cartão CNPJ</p>
                <p className="text-sm text-gray-600">Emitido em: 10/01/2020</p>
              </div>
              <Button variant="outline" size="sm">
                Visualizar
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Inscrição Estadual</p>
                <p className="text-sm text-gray-600">Válida até: 31/12/2024</p>
              </div>
              <Button variant="outline" size="sm">
                Visualizar
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Alvará de Funcionamento</p>
                <p className="text-sm text-gray-600">Válido até: 30/06/2024</p>
              </div>
              <Button variant="outline" size="sm">
                Visualizar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
