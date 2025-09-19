'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Building2, Globe, Phone, MapPin } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { useOnboarding } from '../hooks/useOnboarding'
import { companySchema, CompanyData, COMPANY_SEGMENTS, COMPANY_SIZES } from '../schemas'

export function StepCompany() {
  const { data, updateStepData, isLoading } = useOnboarding()
  const [hasChanges, setHasChanges] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CompanyData>({
    resolver: zodResolver(companySchema),
    defaultValues: data.company || {
      name: '',
      segment: '',
      size: 'micro',
      website: '',
      phone: '',
      cnpj: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
      },
    },
  })

  const watchedValues = watch()

  // Auto-save when form changes
  useEffect(() => {
    if (hasChanges) {
      const timer = setTimeout(() => {
        handleSubmit(onSubmit)()
      }, 1000) // Debounce auto-save

      return () => clearTimeout(timer)
    }
  }, [watchedValues, hasChanges])

  // Track changes
  useEffect(() => {
    setHasChanges(true)
  }, [watchedValues])

  const onSubmit = async (formData: CompanyData) => {
    await updateStepData({ company: formData })
    setHasChanges(false)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-2xl mx-auto"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Company Info Card */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Informações da Empresa</h3>
                <p className="text-gray-400 text-sm">Dados básicos sobre seu negócio</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="name" className="text-white">Nome da Empresa *</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Ex: Minha Loja Online"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.name?.message}
                />
              </div>

              <div>
                <Label htmlFor="segment" className="text-white">Segmento *</Label>
                <Select
                  {...register('segment')}
                  onValueChange={(value) => setValue('segment', value)}
                  error={errors.segment?.message}
                >
                  <option value="">Selecione um segmento</option>
                  {COMPANY_SEGMENTS.map((segment) => (
                    <option key={segment} value={segment}>
                      {segment}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="size" className="text-white">Porte da Empresa *</Label>
                <Select
                  {...register('size')}
                  onValueChange={(value) => setValue('size', value as any)}
                  error={errors.size?.message}
                >
                  {COMPANY_SIZES.map((size) => (
                    <option key={size.value} value={size.value}>
                      {size.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="phone" className="text-white">Telefone *</Label>
                <Input
                  id="phone"
                  {...register('phone')}
                  placeholder="(11) 99999-9999"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.phone?.message}
                />
              </div>

              <div>
                <Label htmlFor="cnpj" className="text-white">CNPJ</Label>
                <Input
                  id="cnpj"
                  {...register('cnpj')}
                  placeholder="00.000.000/0001-00"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.cnpj?.message}
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Website Card */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Presença Online</h3>
                <p className="text-gray-400 text-sm">Site e redes sociais</p>
              </div>
            </div>

            <div>
              <Label htmlFor="website" className="text-white">Website</Label>
              <Input
                id="website"
                {...register('website')}
                placeholder="https://www.minhaloja.com.br"
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                error={errors.website?.message}
              />
            </div>
          </Card>
        </motion.div>

        {/* Address Card */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Endereço</h3>
                <p className="text-gray-400 text-sm">Localização da empresa</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="address.street" className="text-white">Endereço</Label>
                <Input
                  id="address.street"
                  {...register('address.street')}
                  placeholder="Rua, número, bairro"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.address?.street?.message}
                />
              </div>

              <div>
                <Label htmlFor="address.city" className="text-white">Cidade *</Label>
                <Input
                  id="address.city"
                  {...register('address.city')}
                  placeholder="São Paulo"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.address?.city?.message}
                />
              </div>

              <div>
                <Label htmlFor="address.state" className="text-white">Estado *</Label>
                <Input
                  id="address.state"
                  {...register('address.state')}
                  placeholder="SP"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.address?.state?.message}
                />
              </div>

              <div>
                <Label htmlFor="address.zipCode" className="text-white">CEP</Label>
                <Input
                  id="address.zipCode"
                  {...register('address.zipCode')}
                  placeholder="00000-000"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.address?.zipCode?.message}
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Auto-save indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center gap-2 text-gray-400 text-sm"
          >
            <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin" />
            Salvando automaticamente...
          </motion.div>
        )}
      </form>
    </motion.div>
  )
}
