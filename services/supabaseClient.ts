import { createClient } from '@supabase/supabase-js';

// ============================================================================
// INSTRUCTIONS FOR SETUP:
// 1. Create a project at https://supabase.com
// 2. Go to Project Settings > API
// 3. Copy "Project URL" and "anon" public key
// 4. Paste them below
// ============================================================================

const SUPABASE_URL = 'https://qezetbjajcgauawsqycn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlemV0YmphamNnYXVhd3NxeWNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MjY2MzEsImV4cCI6MjA3OTQwMjYzMX0.PBrb_W3uvOt04rowKTOy36ZRPwaI2srPLaTfZ-cSlrs';

// We only create the client if keys are provided to prevent errors in mock mode
export const supabase = (SUPABASE_URL && SUPABASE_ANON_KEY) 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;