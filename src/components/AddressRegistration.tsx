import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useCepQuery } from '../hooks/useCepQuery'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { useSavedAddresses } from '../hooks/useSavedAddresses'
import { maskCep, onlyDigits } from '../lib/cep'
import { SOURCE_LABELS } from '../lib/format'
import { UFS, type Uf } from '../lib/ufs'
import { addressFormSchema, type AddressFormValues } from '../schemas/addressForm'
import { CepNotFoundError } from '../services/errors'
import { SavedAddressList } from './SavedAddressList'
import { Button } from './ui/Button'
import { SelectField } from './ui/SelectField'
import { TextField } from './ui/TextField'
import { UfOptions } from './ui/UfOptions'

const EMPTY_FORM = {
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '' as Uf,
}

function isUf(value: string): value is Uf {
  return (UFS as readonly string[]).includes(value)
}

export function AddressRegistration() {
  const { addresses, add, remove } = useSavedAddresses()
  const [savedMessage, setSavedMessage] = useState('')

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressFormSchema),
    defaultValues: EMPTY_FORM,
    mode: 'onTouched',
  })

  const typedCep = onlyDigits(useWatch({ control, name: 'cep' }))
  const lookup = useCepQuery(typedCep.length === 8 ? typedCep : null)
  const online = useOnlineStatus()
  const found = lookup.data

  // Preenche o que a API devolveu e leva o foco ao primeiro campo que falta.
  useEffect(() => {
    if (!found) return
    const filled = { shouldValidate: true, shouldDirty: true }
    setValue('street', found.street, found.street ? filled : undefined)
    setValue('neighborhood', found.neighborhood, found.neighborhood ? filled : undefined)
    setValue('city', found.city, filled)
    if (isUf(found.state)) setValue('state', found.state, filled)
    setFocus(found.street ? 'number' : 'street')
  }, [found, setValue, setFocus])

  function onSubmit(values: AddressFormValues) {
    add(values)
    reset(EMPTY_FORM)
    setSavedMessage(`Endereço salvo: ${values.street}, ${values.number}.`)
    setFocus('cep')
  }

  const cepField = register('cep')
  const waitingConnection = lookup.fetchStatus === 'paused' || (!online && lookup.isError)

  let cepStatus = 'Ao completar o CEP, o endereço é preenchido automaticamente.'
  if (found) {
    cepStatus = `Endereço preenchido pelo ${SOURCE_LABELS[found.source]}. Confira e informe o número.`
  } else if (waitingConnection) {
    cepStatus = 'Sem conexão. Preencha o endereço manualmente.'
  } else if (lookup.isFetching) {
    cepStatus = 'Buscando o endereço...'
  } else if (lookup.error instanceof CepNotFoundError) {
    cepStatus = 'CEP não encontrado. Confira os números ou preencha o endereço manualmente.'
  } else if (lookup.isError) {
    cepStatus = 'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.'
  }

  return (
    <div>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        aria-label="Cadastro de endereço"
        className="grid gap-4 sm:grid-cols-6"
      >
        <TextField
          label="CEP"
          placeholder="00000-000"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={9}
          className="sm:col-span-6"
          inputClassName="font-mono tracking-wider sm:max-w-56"
          error={errors.cep?.message}
          hint={
            <p aria-live="polite" data-testid="cep-status">
              {cepStatus}
            </p>
          }
          {...cepField}
          onChange={(event) => {
            event.target.value = maskCep(event.target.value)
            return cepField.onChange(event)
          }}
        />
        <TextField
          label="Logradouro"
          autoComplete="address-line1"
          className="sm:col-span-4"
          error={errors.street?.message}
          {...register('street')}
        />
        <TextField
          label="Número"
          className="sm:col-span-2"
          error={errors.number?.message}
          {...register('number')}
        />
        <TextField
          label="Complemento"
          optional
          autoComplete="address-line2"
          className="sm:col-span-3"
          error={errors.complement?.message}
          {...register('complement')}
        />
        <TextField
          label="Bairro"
          className="sm:col-span-3"
          error={errors.neighborhood?.message}
          {...register('neighborhood')}
        />
        <TextField
          label="Cidade"
          autoComplete="address-level2"
          className="sm:col-span-4"
          error={errors.city?.message}
          {...register('city')}
        />
        <SelectField
          label="UF"
          autoComplete="address-level1"
          className="sm:col-span-2"
          error={errors.state?.message}
          {...register('state')}
        >
          <UfOptions />
        </SelectField>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-6">
          <Button type="submit">Salvar endereço</Button>
          <Button
            variant="ghost"
            onClick={() => {
              reset(EMPTY_FORM)
              setSavedMessage('')
            }}
          >
            Limpar campos
          </Button>
          <p role="status" className="text-sm font-medium text-accent-strong">
            {savedMessage}
          </p>
        </div>
      </form>

      <SavedAddressList addresses={addresses} onRemove={remove} />
    </div>
  )
}
