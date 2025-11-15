import xeroService from './xero.service.js'
import { formatMessage } from '../utils/formatMessages.js'

/**
 * Idea Expander Service
 * Orchestrates the 4-agent sequential workflow:
 * 1. idea_extractor → 2. expansion_synthesizer → 3. style_trainer → 4. final_writer
 */
class IdeaExpanderService {
  /**
   * Agent 1: Idea Extractor
   * Identifies core idea, intent, context, and constraints
   * @param {string} userInput - The user's original idea input
   * @returns {Promise<string>} Extracted idea analysis
   */
  async runExtractor(userInput) {
    const prompt = `Analyze the following idea and extract:
1. Core idea (the main concept)
2. Intent (what the user wants to achieve)
3. Context (background information and circumstances)
4. Constraints (limitations or requirements)

User Input: ${userInput}

Provide a structured analysis of these four components.`

    const topicString = formatMessage('idea_extractor', prompt)
    return await xeroService.callXero(topicString)
  }

  /**
   * Agent 2: Expansion Synthesizer
   * Generates structured expansion outline and detailed sections
   * @param {string} extractorOutput - Output from the idea extractor
   * @returns {Promise<string>} Structured expansion outline
   */
  async runSynthesizer(extractorOutput) {
    const prompt = `Based on the following idea analysis, create a comprehensive expansion outline:

${extractorOutput}

Generate:
1. A structured expansion outline with main sections
2. Detailed subsections for each main section
3. Key points and talking points for each subsection
4. Logical flow and progression between sections

Format the output as a clear, hierarchical outline that can guide detailed content creation.`

    const topicString = formatMessage('expansion_synthesizer', prompt)
    return await xeroService.callXero(topicString)
  }

  /**
   * Agent 3: Style Trainer
   * Learns tone, voice, and writing texture from user examples
   * @param {string} toneDescription - User's description of desired tone
   * @param {Array<string>} exampleTexts - Array of 3-5 example texts
   * @returns {Promise<string>} Style blueprint/guidelines
   */
  async runToneTrainer(toneDescription, exampleTexts = []) {
    const examplesText =
      exampleTexts.length > 0
        ? `\n\nExample Texts:\n${exampleTexts
            .map((text, idx) => `\nExample ${idx + 1}:\n${text}`)
            .join('\n')}`
        : ''

    const prompt = `Analyze the following tone description and example texts to create a style blueprint:

Tone Description: ${toneDescription}${examplesText}

Extract and document:
1. Tone characteristics (formal, casual, technical, etc.)
2. Voice patterns (sentence structure, word choice, rhythm)
3. Writing texture (density, flow, pacing)
4. Specific stylistic elements (metaphors, examples, transitions)
5. Do's and don'ts for maintaining consistency

Create a comprehensive style guide that can be used to write content matching this tone and voice.`

    const topicString = formatMessage('style_trainer', prompt)
    return await xeroService.callXero(topicString)
  }

  /**
   * Agent 4: Final Writer
   * Produces polished final content using all previous agent outputs
   * @param {string} extractorOutput - Output from idea extractor
   * @param {string} synthesizerOutput - Output from expansion synthesizer
   * @param {string} styleBlueprint - Output from style trainer
   * @returns {Promise<string>} Final polished content
   */
  async runFinalWriter(extractorOutput, synthesizerOutput, styleBlueprint) {
    const prompt = `Using the following information, write polished, final content:

IDEA ANALYSIS:
${extractorOutput}

EXPANSION OUTLINE:
${synthesizerOutput}

STYLE BLUEPRINT:
${styleBlueprint}

Write comprehensive, polished content that:
1. Follows the expansion outline structure
2. Incorporates all insights from the idea analysis
3. Adheres strictly to the style blueprint (tone, voice, texture)
4. Is ready for publication or presentation
5. Maintains consistency throughout

Produce the complete final output.`

    const topicString = formatMessage('final_writer', prompt)
    return await xeroService.callXero(topicString)
  }

  /**
   * Main orchestration method
   * Runs all 4 agents in sequence
   * @param {Object} params - Input parameters
   * @param {string} params.userInput - User's original idea
   * @param {string} params.toneDescription - Desired tone description
   * @param {Array<string>} params.exampleTexts - Example texts for style training
   * @returns {Promise<Object>} Results from all agents and final output
   */
  async run({ userInput, toneDescription = '', exampleTexts = [] }) {
    if (!userInput || typeof userInput !== 'string') {
      throw new Error('userInput is required and must be a string')
    }

    const results = {
      extractor: null,
      synthesizer: null,
      style: null,
      final: null,
    }

    try {
      // Step 1: Extract core idea
      results.extractor = await this.runExtractor(userInput)

      // Step 2: Generate expansion outline
      results.synthesizer = await this.runSynthesizer(results.extractor)

      // Step 3: Train style (can run in parallel with synthesizer, but sequential for clarity)
      results.style = await this.runToneTrainer(toneDescription, exampleTexts)

      // Step 4: Write final content
      results.final = await this.runFinalWriter(
        results.extractor,
        results.synthesizer,
        results.style
      )

      return {
        final_output: results.final,
        steps: results,
      }
    } catch (error) {
      // Include partial results in error for debugging
      throw new Error(
        `Idea expansion failed: ${
          error.message
        }. Partial results: ${JSON.stringify(results, null, 2)}`
      )
    }
  }
}

export default new IdeaExpanderService()
