/**
 * @typedef {Object} Conversation
 * @property {string} id
 * @property {string[]} participants - UIDs of the two users in the conversation
 * @property {Object.<string, {username: string, avatarUrl: string|null}>} participantDetails - Keyed by UID
 * @property {string|null} lastMessage
 * @property {import('firebase/firestore').Timestamp} lastMessageAt
 * @property {string|null} lastMessageSenderId
 * @property {Object.<string, number>} unreadCount - Unread message counts keyed by UID
 */

/**
 * @typedef {Object} Message
 * @property {string} id
 * @property {string} senderId
 * @property {string} text
 * @property {import('firebase/firestore').Timestamp} createdAt
 * @property {string[]} readBy - UIDs of users who have read this message
 */
