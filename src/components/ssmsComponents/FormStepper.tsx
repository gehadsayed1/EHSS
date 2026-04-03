'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

import type { DefaultValues, FieldValues } from 'react-hook-form'
import { useForm, FormProvider } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Button, Step, StepLabel, Stepper, Typography } from '@mui/material'

import StepperCustomDot from '../stepper-dot'

export type StepItem = {
  title: string
  subtitle?: string
  fields?: string[]
  content: ReactNode
}

export type FormStepperProps<T extends FieldValues> = {
  schema: any
  steps: StepItem[]
  submitStep?: number
  defaultValues?: DefaultValues<T>
  onSubmit: (data: T) => void
}

export default function FormStepper<T extends FieldValues>({
  schema,
  steps,
  submitStep,
  defaultValues,
  onSubmit
}: FormStepperProps<T>) {
  const [activeStep, setActiveStep] = useState(0)

  const methods = useForm<T>({
    resolver: valibotResolver(schema),
    defaultValues,
    mode: 'onChange'
  })

  const {
    handleSubmit,
    formState: { errors }
  } = methods

  const finalSubmitStep = submitStep ?? steps.length - 1

  const nextStep = () => setActiveStep(prev => prev + 1)
  const prevStep = () => setActiveStep(prev => prev - 1)

  const submitHandler = (data: T) => {
    if (activeStep === finalSubmitStep) {
      onSubmit(data)
    } else {
      nextStep()
      console.log('s')
    }
  }

  const hasStepError = (fields?: string[]) => {
    if (!fields) return false

    return fields.some(field => errors[field])
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(submitHandler)}>
        {/* Stepper */}
        <div className='w-full md:w-1/2 m-auto'>
          <Stepper activeStep={activeStep}>
            {steps.map(label => {
              return (
                <Step key={label.title}>
                  <StepLabel
                    slots={{
                      stepIcon: StepperCustomDot
                    }}
                  >
                    <div className='step-label'>
                      <div>
                        <Typography className='step-title' color='text.primary'>
                          {label.title}
                        </Typography>
                        <Typography className='step-subtitle' color='text.primary'>
                          {label.subtitle}
                        </Typography>
                      </div>
                    </div>
                  </StepLabel>
                </Step>
              )
            })}
          </Stepper>
        </div>
        {/* Content */}
        <div className='mt-6 grid grid-cols-1 gap-5'>{steps[activeStep].content}</div>

        {/* Buttons */}
        <div className='flex justify-between mt-6'>
          <Button disabled={activeStep === 0} onClick={prevStep} variant='outlined'>
            Back
          </Button>

          <Button type='submit' variant='contained'>
            {activeStep === finalSubmitStep ? 'Submit' : 'Next'}
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
