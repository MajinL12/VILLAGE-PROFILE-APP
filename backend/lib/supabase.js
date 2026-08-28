const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

console.log("SUPABASE_URL ada:", !!process.env.SUPABASE_URL);
console.log("SUPABASE_SERVICE_ROLE_KEY ada:", !!process.env.SUPABASE_SERVICE_ROLE_KEY);

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = supabase;