/**
 * Server Actions for expense operations
 */
'use server'

import { CreateExpenseSchema } from '@/server/models/expense'
import type { ValidatedExpense } from '@/types/expense'
import { z } from 'zod'

/**
 * Server Action to validate and process new expense from form data.
 * Generates UUID and timestamp, then returns validated expense object for client storage.
 *
 * @param formData - Form data from expense form submission
 * @returns Validated expense object or error object with field errors
 */
export async function addExpense(formData: FormData): Promise<
  | { success: true; expense: ValidatedExpense }
  | { success: false; fieldErrors: Record<string, string> }
> {
  try {
    // Extract form data
    const rawData = {
      amount: formData.get('amount'),
      date: formData.get('date'),
      category: formData.get('category') || null,
      description: formData.get('description') || ''
    }

    // Validate with Zod schema
    const validated = CreateExpenseSchema.parse(rawData)

    // Generate UUID and timestamp
    const expense: ValidatedExpense = {
      id: crypto.randomUUID(),
      amount: validated.amount,
      date: validated.date,
      category: validated.category,
      description: validated.description,
      createdAt: new Date().toISOString()
    }

    return { success: true, expense }
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Convert Zod errors to field errors
      const fieldErrors: Record<string, string> = {}
      error.errors.forEach((err) => {
        const field = err.path[0]?.toString()
        if (field) {
          fieldErrors[field] = err.message
        }
      })

      return { success: false, fieldErrors }
    }

    // Unexpected error
    return {
      success: false,
      fieldErrors: { _form: 'An unexpected error occurred' }
    }
  }
}
