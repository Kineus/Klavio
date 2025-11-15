/**
 * Formats messages for Xero API topic string
 * Format: [ROLE]: CONTENT
 *
 * @param {string} role - The agent role (e.g., 'idea_extractor', 'expansion_synthesizer')
 * @param {string} content - The message content
 * @returns {string} Formatted topic string
 */
export function formatMessage(role, content) {
  if (!role || !content) {
    throw new Error('Role and content are required for message formatting')
  }
  return `[${role}]: ${content}`
}

/**
 * Formats multiple messages into a single topic string
 * Useful for combining context from previous agents
 *
 * @param {Array<{role: string, content: string}>} messages - Array of message objects
 * @returns {string} Combined topic string
 */
export function formatMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('Messages must be a non-empty array')
  }

  return messages
    .map((msg) => formatMessage(msg.role, msg.content))
    .join('\n\n')
}

export default { formatMessage, formatMessages }
