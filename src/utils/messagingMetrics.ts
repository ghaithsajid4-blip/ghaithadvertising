/**
 * Helper utility for Meta Messaging Metrics (WhatsApp, Instagram, Messenger)
 * Calculates strictly REAL counts, channel breakdowns, and Cost Per Message ($/Msg)
 * from Meta Graph API action arrays. NO synthetic or mock estimations.
 */

export interface MessagingChannelBreakdown {
  messages: number;
  costPerMessage: number;
  whatsappMessages: number;
  costPerWhatsapp: number;
  instagramMessages: number;
  costPerInstagram: number;
  messengerMessages: number;
  costPerMessenger: number;
  leads: number;
  purchases: number;
  linkClicks: number;
}

export function calculateMessagingMetrics(
  spend: number,
  clicks: number,
  objective?: string,
  actions?: any[]
): MessagingChannelBreakdown {
  let whatsappMessages = 0;
  let instagramMessages = 0;
  let messengerMessages = 0;
  let generalMessages = 0;
  let leads = 0;
  let purchases = 0;
  let linkClicks = 0;

  if (Array.isArray(actions) && actions.length > 0) {
    for (const act of actions) {
      const type = (act.action_type || '').toLowerCase();
      const val = parseInt(act.value || '0', 10);
      if (isNaN(val) || val <= 0) continue;

      if (type.includes('lead')) {
        leads += val;
      } else if (type.includes('purchase')) {
        purchases += val;
      } else if (type === 'link_click' || type.includes('link_click')) {
        linkClicks += val;
      }

      // Check specific messaging channels
      if (
        type.includes('whatsapp') ||
        type.includes('click_to_whatsapp') ||
        type.includes('onsite_conversion.messaging_conversation_started_7d_whatsapp')
      ) {
        whatsappMessages += val;
      } else if (
        type.includes('instagram_direct') ||
        type.includes('ig_direct') ||
        type.includes('onsite_conversion.messaging_conversation_started_7d_instagram')
      ) {
        instagramMessages += val;
      } else if (
        type.includes('messenger') ||
        type.includes('onsite_conversion.messaging_conversation_started_7d_messenger')
      ) {
        messengerMessages += val;
      } else if (
        type.includes('messaging_conversation_started') ||
        type.includes('messaging_first_reply') ||
        type.includes('messages_received') ||
        type.includes('onsite_conversion.messaging') ||
        type.includes('contact_total')
      ) {
        generalMessages += val;
      }
    }
  }

  // Real total message count
  const breakdownSum = whatsappMessages + instagramMessages + messengerMessages;
  const totalMessages = breakdownSum > 0 ? breakdownSum : generalMessages;

  const costPerMessage = totalMessages > 0 && spend > 0 ? parseFloat((spend / totalMessages).toFixed(2)) : 0;
  const costPerWhatsapp = whatsappMessages > 0 && spend > 0 ? parseFloat(((spend * (whatsappMessages / Math.max(1, totalMessages))) / whatsappMessages).toFixed(2)) : 0;
  const costPerInstagram = instagramMessages > 0 && spend > 0 ? parseFloat(((spend * (instagramMessages / Math.max(1, totalMessages))) / instagramMessages).toFixed(2)) : 0;
  const costPerMessenger = messengerMessages > 0 && spend > 0 ? parseFloat(((spend * (messengerMessages / Math.max(1, totalMessages))) / messengerMessages).toFixed(2)) : 0;

  return {
    messages: totalMessages,
    costPerMessage,
    whatsappMessages,
    costPerWhatsapp,
    instagramMessages,
    costPerInstagram,
    messengerMessages,
    costPerMessenger,
    leads,
    purchases,
    linkClicks,
  };
}

