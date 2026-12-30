// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SavingsCalculator } from '../-sections/savings-calculator'
import { WorkflowFinder } from './workflow-finder'

afterEach(cleanup)

it('shows the automation example for the selected workflow', () => {
  render(<WorkflowFinder />)
  expect(
    screen.getByRole('radio', { name: 'Drowning in spreadsheets', checked: true }),
  ).toBeDefined()

  fireEvent.click(screen.getByRole('radio', { name: 'Coordinating appointments' }))
  expect(screen.getByText(/let customers book available times/i)).toBeDefined()
  expect(screen.queryByText(/enter a customer or order once/i)).toBeNull()
})

it('estimates annual and monthly savings from the current inputs', () => {
  render(<SavingsCalculator />)
  expect(screen.getByText('$10,400')).toBeDefined()
  expect(screen.getByText('$867')).toBeDefined()
  expect(screen.getByText('416')).toBeDefined()

  fireEvent.change(screen.getByRole('spinbutton', { name: /weekly hours/i }), {
    target: { value: '5' },
  })
  fireEvent.change(screen.getByRole('spinbutton', { name: /hourly labor cost/i }), {
    target: { value: '30' },
  })
  fireEvent.change(screen.getByRole('slider', { name: /percentage of work automated/i }), {
    target: { value: '50' },
  })
  expect(screen.getByText('$3,900')).toBeDefined()
  expect(screen.getByText('$325')).toBeDefined()
  expect(screen.getByText('130')).toBeDefined()
})

it('runs the selected workflow without delays when reduced motion is enabled', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  try {
    render(<WorkflowFinder />)
    fireEvent.click(screen.getByRole('button', { name: 'Run workflow' }))
    expect(screen.getByRole('status').textContent).toBe('Workflow complete')
    fireEvent.click(screen.getByRole('radio', { name: 'Coordinating appointments' }))
    expect(screen.getByRole('status').textContent).toBe('Ready to run')
  } finally {
    vi.unstubAllGlobals()
  }
})
