import ideaExpanderService from '../services/ideaExpander.service.js'

/**
 * Controller for the idea expander endpoint
 * Handles request validation and response formatting
 */
class ExpanderController {
  /**
   * Validates the request payload
   * @param {Object} body - Request body
   * @returns {Object} Validation result { valid: boolean, errors: string[] }
   */
  validatePayload(body) {
    const errors = []

    if (
      !body.user_input ||
      typeof body.user_input !== 'string' ||
      body.user_input.trim().length === 0
    ) {
      errors.push('user_input is required and must be a non-empty string')
    }

    if (body.tone_description && typeof body.tone_description !== 'string') {
      errors.push('tone_description must be a string')
    }

    if (body.example_texts) {
      if (!Array.isArray(body.example_texts)) {
        errors.push('example_texts must be an array')
      } else {
        const invalidTexts = body.example_texts.filter(
          (text) => typeof text !== 'string' || text.trim().length === 0
        )
        if (invalidTexts.length > 0) {
          errors.push('All example_texts must be non-empty strings')
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * POST /expand endpoint handler
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async expand(req, res) {
    try {
      // Validate payload
      const validation = this.validatePayload(req.body)
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.errors,
        })
      }

      // Extract and normalize inputs
      const userInput = req.body.user_input.trim()
      const toneDescription = (req.body.tone_description || '').trim()
      const exampleTexts = (req.body.example_texts || [])
        .map((text) => text.trim())
        .filter((text) => text.length > 0)

      // Run the idea expansion workflow
      const result = await ideaExpanderService.run({
        userInput,
        toneDescription,
        exampleTexts,
      })

      // Return success response
      return res.status(200).json({
        success: true,
        final_output: result.final_output,
        steps: {
          extractor: result.steps.extractor,
          synthesizer: result.steps.synthesizer,
          style: result.steps.style,
          final: result.steps.final,
        },
      })
    } catch (error) {
      console.error('Expander controller error:', error)

      return res.status(500).json({
        error: 'Internal server error',
        message: error.message || 'An unexpected error occurred',
      })
    }
  }
}

export default new ExpanderController()
