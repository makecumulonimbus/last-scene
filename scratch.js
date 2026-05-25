const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = "https://swhlewllwdfypiijkxnl.supabase.co";
const supabaseKey = "sb_publishable_HdsL5msUGOP7CN6Dkn-TXg_GXzKpb_S";

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFetch() {
  const { data, error } = await supabase.from('media').select('*');
  console.log('Data:', data);
  console.log('Error:', error);
}

testFetch();
