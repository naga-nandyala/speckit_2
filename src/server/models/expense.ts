/**
 * Expense validation model using Zod
 */
import { z } from 'zod'
import { EXPENSE_CATEGORIES } from '@/types/expense'

/**
 * Zod schema for validating expense creation input.
 * Validates amount, date, category, and description per data-model.md specifications.
 */
export const CreateExpenseSchema = z.object({
  amount: z
    .number()
    .or(z.string().transform((val) => parseFloat(val)))
    .pipe(
      z.number()
        .positive('Amount must be greater than zero')
        .max(999_999_999, 'Amount cannot exceed $999,999,999')
        .refine(
          (val) => {
            if (!Number.isFinite(val)) return false
            // Check decimal places by converting to string and checking format
            const str = val.toString()
            const decimalIndex = str.indexOf('.')
            if (decimalIndex === -1) return true // No decimals is fine
            const decimalPlaces = str.length - decimalIndex - 1
            return decimalPlaces <= 2
          },
          'Amount must have at most 2 decimal places'
        )
    ),

  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine((val) => {
      const date = new Date(val)
      const now = new Date()
      const tenYearsAgo = new Date(now.getFullYear() - 10, now.getMonth(), now.getDate())
      const oneYearFuture = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())

      return date >= tenYearsAgo && date <= oneYearFuture
    }, 'Date must be within last 10 years and not more than 1 year in future'),

  category: z
    .enum(EXPENSE_CATEGORIES as unknown as [string, ...string[]])
    .nullable()
    .optional()
    .default(null),

  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .optional()
    .default('')
})

export type CreateExpenseData = z.infer<typeof CreateExpenseSchema>
