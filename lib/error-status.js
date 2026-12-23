'use strict'

const {
  kReplyHasStatusCode
} = require('./symbols')

function getErrorStatusCode (err) {
  try {
    if (err?.statusCode >= 400 && err.statusCode <= 599) return err.statusCode
    if (err?.status >= 400 && err.status <= 599) return err.status
  } catch {}
  return undefined
}

function setErrorStatusCode (reply, err) {
  if (!reply[kReplyHasStatusCode] || reply.statusCode === 200) {
    reply.code(getErrorStatusCode(err) ?? 500)
  }
}

// Subscribers of the handler error channel read reply.statusCode. Give it the
// status the default error handler would use while they are notified, then
// restore it: a custom error handler must see and send the same status whether
// or not something subscribes to the channel.
function publishErrorWithStatusCode (channel, store, reply, err) {
  const statusCode = reply.raw.statusCode
  const hasStatusCode = reply[kReplyHasStatusCode]
  setErrorStatusCode(reply, err)
  try {
    channel.publish(store)
  } finally {
    reply.raw.statusCode = statusCode
    reply[kReplyHasStatusCode] = hasStatusCode
  }
}

module.exports = { getErrorStatusCode, setErrorStatusCode, publishErrorWithStatusCode }
