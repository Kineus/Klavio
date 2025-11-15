import express from 'express'
import expanderController from '../controllers/expander.controller.js'

const router = express.Router()

/**
 * POST /expand
 * Expands an idea using the 4-agent workflow
 *
 * Request body:
 * {
 *   user_input: string (required),
 *   tone_description: string (optional),
 *   example_texts: string[] (optional)
 * }
 *
 * Response:
 * {
 *   success: boolean,
 *   final_output: string,
 *   steps: {
 *     extractor: string,
 *     synthesizer: string,
 *     style: string,
 *     final: string
 *   }
 * }
 */
router.post('/expand', (req, res) => expanderController.expand(req, res))

export default router
