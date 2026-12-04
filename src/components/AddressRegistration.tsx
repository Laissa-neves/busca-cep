import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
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

type AutoField = 'street' | 'neighborhood' | 'city' | 'state'
const AUTO_FIELDS: AutoField[] = ['street', 'neighborhood', 'city', 'state']
const NOTHING_FILLED: Record<AutoField, string> = { street: '', neighborhood: '', city: '', state: '' }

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
    getValues,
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

  // o que a consulta preencheu; serve para saber o que a pessoa já mudou à mão
  const autoFilled = useRef(NOTHING_FILLED)

  // CEP mudou: sai o que veio da consulta anterior e ficou como estava. O que foi editado fica.
  useEffect(() => {
    for (const name of AUTO_FIELDS) {
      const previous = autoFilled.current[name]
      if (previous && getValues(name) === previous) setValue(name, name === 'state' ? ('' as Uf) : '')
    }
    autoFilled.current = NOTHING_FILLED
  }, [typedCep, getValues, setValue])

  // Preenche o que a API devolveu sem apagar o que a pessoa digitou, e leva o foco ao primeiro
  // campo que falta.
  useEffect(() => {
    if (!found) return
    const values: Record<AutoField, string> = {
      street: found.street,
      neighborhood: found.neighborhood,
      city: found.city,
      state: isUf(found.state) ? found.state : '',
    }
    const filled = { shouldValidate: true, shouldDirty: true }
    for (const name of AUTO_FIELDS) {
      if (!values[name] || getValues(name) !== '') continue
      setValue(name, name === 'state' ? (values[name] as Uf) : values[name], filled)
    }
    autoFilled.current = values
    setFocus(getValues('street') ? 'number' : 'street')
  }, [found, getValues, setValue, setFocus])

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
