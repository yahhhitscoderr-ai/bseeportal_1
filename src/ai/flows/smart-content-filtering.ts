'use server';

/**
 * @fileOverview This file defines a Genkit flow for smart content filtering, allowing admins to check if content complies with campus policies.
 *
 * - SmartContentFilteringInput: Input type for the smartContentFiltering function.
 * - SmartContentFilteringOutput: Output type for the smartContentFiltering function.
 * - smartContentFiltering: An async function that takes SmartContentFilteringInput and returns a Promise of SmartContentFilteringOutput.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartContentFilteringInputSchema = z.object({
  content: z.string().describe('The content to be checked for compliance with campus policies.'),
});
export type SmartContentFilteringInput = z.infer<typeof SmartContentFilteringInputSchema>;

const SmartContentFilteringOutputSchema = z.object({
  isCompliant: z.boolean().describe('Whether the content complies with campus policies.'),
  reason: z
    .string()
    .optional()
    .describe('The reason for the compliance determination, if any.'),
});
export type SmartContentFilteringOutput = z.infer<typeof SmartContentFilteringOutputSchema>;

export async function smartContentFiltering(
  input: SmartContentFilteringInput
): Promise<SmartContentFilteringOutput> {
  return smartContentFilteringFlow(input);
}

const smartContentFilteringPrompt = ai.definePrompt({
  name: 'smartContentFilteringPrompt',
  input: {schema: SmartContentFilteringInputSchema},
  output: {schema: SmartContentFilteringOutputSchema},
  prompt: `You are an AI assistant that helps admins determine whether user-generated content complies with campus policies.

  Campus policies prohibit hate speech, harassment, dangerous content, sexually explicit content and incivility.

  Given the following content, determine whether it complies with campus policies.  If it does not comply, explain why.

  Content: {{{content}}} `,
});

const smartContentFilteringFlow = ai.defineFlow(
  {
    name: 'smartContentFilteringFlow',
    inputSchema: SmartContentFilteringInputSchema,
    outputSchema: SmartContentFilteringOutputSchema,
  },
  async input => {
    const {output} = await smartContentFilteringPrompt(input);
    return output!;
  }
);
