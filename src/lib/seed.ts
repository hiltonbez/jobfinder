import type { Q } from './db';
import { hashPassword } from './secure';
import { loadDemo, loadDemoTailor } from './demo';

/** Makes the admin account on first start. ADMIN_PASSWORD is only used when the account does not exist yet. */
export async function seed(q: Q) {
  const email = (process.env.ADMIN_EMAIL || 'hilton@aifundi.io').trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
  const [u] = await q('select id,is_admin from users where email=$1', [email]);
  if (u) {
    if (!u.is_admin) await q('update users set is_admin=true where id=$1', [u.id]);
    // Admins still on the demo profile get the demo tailored CV once it exists in the app.
    const [demo] = await q(`select 1 from profiles p where p.user_id=$1 and p.cv_name='thandi-mokoena-cv.txt' and not exists (select 1 from tailored t where t.user_id=p.user_id)`, [u.id]);
    if (demo) await loadDemoTailor(q, u.id);
    return;
  }
  if (!pw) return;
  const [n] = await q('insert into users(email,name,pw,is_admin) values($1,$2,$3,true) returning id', [email, 'Hilton (admin)', await hashPassword(pw)]);
  await loadDemo(q, n.id);
}
