import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://hcxfhrlifsnwmxlcyylz.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_wUSNeFQ-8lq7-eXhidbTaA_66Zwe2V4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Map a Supabase scan_logs row to the frontend ScanResponse shape.
 */
function mapRowToScan(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    user_email: row.user_email,
    scan_type: row.scan_type,
    target: row.target,
    final_score: row.final_score,
    verdict: row.verdict,
    vision_score: row.vision_score,
    nlp_score: row.nlp_score,
    triggered_signals: row.signals || [],
    details: row.details || {},
    created_at: row.created_at,
  };
}

/**
 * Save a scan result to Supabase scan_logs tied to the authenticated user's email.
 */
export async function saveScanLog(user, scanResult) {
  if (!user || !scanResult) return null;

  const payload = {
    user_id: user.id,
    user_email: user.email,
    scan_type: scanResult.scan_type || 'url',
    target: scanResult.target || '',
    final_score: Number((scanResult.final_score ?? 0).toFixed(4)),
    verdict: scanResult.verdict || 'SAFE',
    vision_score:
      scanResult.vision_score != null ? Number(scanResult.vision_score.toFixed(4)) : null,
    nlp_score: scanResult.nlp_score != null ? Number(scanResult.nlp_score.toFixed(4)) : null,
    signals: scanResult.triggered_signals || [],
    details: scanResult.details || {},
  };

  const { data, error } = await supabase
    .from('scan_logs')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error('Failed to sync scan log to Supabase:', error);
    return null;
  }

  return mapRowToScan(data);
}

/**
 * Fetch scan logs for the authenticated user from Supabase.
 */
export async function fetchUserScanLogs(userId, limit = 15) {
  const { data, error } = await supabase
    .from('scan_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message || 'Failed to load synced scan logs');
  }

  return (data || []).map(mapRowToScan);
}

/**
 * Compute summary telemetry stats for the authenticated user from Supabase scan_logs.
 */
export async function fetchUserStats(userId) {
  const { data, error } = await supabase
    .from('scan_logs')
    .select('verdict, final_score')
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message || 'Failed to load synced stats');
  }

  const rows = data || [];
  const total_scans = rows.length;
  let phishing_count = 0;
  let suspicious_count = 0;
  let safe_count = 0;
  let scoreSum = 0;

  for (const r of rows) {
    if (r.verdict === 'PHISHING') phishing_count += 1;
    else if (r.verdict === 'SUSPICIOUS') suspicious_count += 1;
    else safe_count += 1;
    scoreSum += Number(r.final_score || 0);
  }

  return {
    total_scans,
    phishing_count,
    suspicious_count,
    safe_count,
    average_threat_score: total_scans > 0 ? Number((scoreSum / total_scans).toFixed(4)) : 0.0,
  };
}

/**
 * Save analyst feedback for a synced scan log to Supabase user_feedbacks.
 */
export async function saveUserFeedback(userId, scanId, isCorrect, comment = '') {
  const { data, error } = await supabase
    .from('user_feedbacks')
    .insert({
      user_id: userId,
      scan_id: scanId,
      is_correct: isCorrect,
      comment: comment || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to save feedback to Supabase');
  }

  return data;
}
