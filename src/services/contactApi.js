import { supabase } from '../lib/supabase.js'

export const submitContactMessage = async ({ name, email, message, userId }) => {
  const payload = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    user_id: userId || null,
    user_agent: navigator.userAgent,
  }

  const { error } = await supabase
    .from('contact_messages')
    .insert(payload)

  if (error) {
    throw new Error('We could not submit your message. Please check your details and try again.')
  }
}
