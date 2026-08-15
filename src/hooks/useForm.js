import { useCallback, useState } from 'react'

export function useForm(initialValues, validator) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const setValue = useCallback((field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }, [])

  const setFields = useCallback((patch) => {
    setValues((prev) => ({ ...prev, ...patch }))
  }, [])

  const validate = useCallback(() => {
    const nextErrors = validator ? validator(values) : {}
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }, [values, validator])

  const reset = useCallback((nextValues) => {
    setValues(nextValues || initialValues)
    setErrors({})
  }, [initialValues])

  return { values, errors, setValue, setFields, validate, reset }
}

export const required = (message = 'This field is required') => (value) =>
  value == null || value === '' || value === false ? message : null

export const validEmail = (value) =>
  value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Enter a valid email address' : null

export const validPhone = (value) =>
  value && String(value).replace(/\D/g, '').length < 9 ? 'Enter a valid phone number' : null