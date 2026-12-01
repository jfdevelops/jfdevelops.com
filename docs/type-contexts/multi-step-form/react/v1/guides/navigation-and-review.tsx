import { defineMultiStepForm } from '@jfdevelops/react-multi-step-form'

export const createRegistrationForm = defineMultiStepForm({
  steps: {
    step1: {
      title: 'Contact details',
      description: 'Where should we send your confirmation?',
      fields: {
        email: {
          defaultValue: '',
          isRequired: true,
          label: 'Email',
          placeholder: 'name@example.com',
        },
      },
      isComplete: ({ email }) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    },
    step2: {
      title: 'Review registration',
      fields: { accepted: { defaultValue: false, label: 'Confirm these details' } },
      isComplete: ({ accepted }) => accepted,
    },
  },
}).configure()

export const registration = createRegistrationForm().withContext()
