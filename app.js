
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

$('#year').textContent = new Date().getFullYear();

$('#menuToggle')?.addEventListener('click', () => {
  $('#mainNav')?.classList.toggle('open');
});

$$('#mainNav a').forEach(a => {
  a.addEventListener('click', () => $('#mainNav')?.classList.remove('open'));
});

const dialog = $('#accountDialog');

$('#accountButton')?.addEventListener('click', () => dialog?.showModal());
$('#dialogGoogle')?.addEventListener('click', googleSignIn);
$('#googleSignIn')?.addEventListener('click', googleSignIn);

$('#signOut')?.addEventListener('click', async () => {
  await supabase.auth.signOut();
  await refreshSession();
});

async function googleSignIn() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });

  if (error) $('#authMessage').textContent = error.message;
}

function safeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

async function refreshSession() {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;

  $('#memberStatus').textContent = user
    ? 'Welcome to the Anisha’s World community!'
    : 'You are viewing as a guest. Sign in with Google to join the conversation.';

  $('#accountButton').textContent = user ? 'MY ACCOUNT' : 'SIGN IN';
  $('#googleSignIn').hidden = !!user;
  $('#signOut').hidden = !user;

  $('#authMessage').textContent = user
    ? 'Your community account is active.'
    : 'Free to join. Sign in to create your profile.';

  await loadWall(user);
}

async function loadWall(user) {
  const ids = $$('.post').map(post => Number(post.dataset.postId));

  const { data: likes, error: likeError } = await supabase
    .from('likes')
    .select('id, wordpress_post_id, user_id')
    .in('wordpress_post_id', ids);

  const { data: comments, error: commentError } = await supabase
    .from('comments')
    .select('id, wordpress_post_id, parent_id, body, user_id, profiles(display_name, username)')
    .in('wordpress_post_id', ids)
    .is('parent_id', null)
    .order('created_at', { ascending: true });

  if (likeError || commentError) {
    $('#authMessage').textContent = 'Community data is not available yet. Please try again later.';
    return;
  }

  for (const card of $$('.post')) {
    const id = Number(card.dataset.postId);
    const postLikes = (likes || []).filter(item => item.wordpress_post_id === id);
    const button = $('[data-like]', card);

    $('.like-count', button).textContent = postLikes.length;
    button.classList.toggle(
      'liked',
      !!user && postLikes.some(item => item.user_id === user.id)
    );
    button.disabled = !user;

    const notes = (comments || []).filter(item => item.wordpress_post_id === id);

    $('[data-comments]', card).innerHTML = notes.map(note =>
      '<div class="comment"><strong>' +
      safeText(note.profiles?.display_name || note.profiles?.username || 'Member') +
      '</strong>' + safeText(note.body) + '</div>'
    ).join('');

    $('.comment-count', card).textContent =
      notes.length + ' COMMUNITY NOTES';

    const form = $('[data-comment-form]', card);
    $('input', form).disabled = !user;
    $('button', form).disabled = !user;
  }
}

$$('[data-like]').forEach(button => {
  button.addEventListener('click', async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      dialog?.showModal();
      return;
    }

    const id = Number(button.closest('.post').dataset.postId);

    const { data: existing } = await supabase
      .from('likes')
      .select('id')
      .eq('wordpress_post_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    const result = existing
      ? await supabase.from('likes').delete().eq('id', existing.id)
      : await supabase.from('likes').insert({
          wordpress_post_id: id,
          user_id: user.id
        });

    if (result.error) {
      alert(result.error.message);
    } else {
      await loadWall(user);
    }
  });
});

$$('[data-comment-form]').forEach(form => {
  form.addEventListener('submit', async event => {
    event.preventDefault();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      dialog?.showModal();
      return;
    }

    const body = new FormData(form).get('comment').toString().trim();
    if (!body) return;

    const { error } = await supabase.from('comments').insert({
      wordpress_post_id: Number(form.closest('.post').dataset.postId),
      user_id: user.id,
      body
    });

    if (error) {
      alert(error.message);
    } else {
      form.reset();
      await loadWall(user);
    }
  });
});

supabase.auth.onAuthStateChange(() => {
  setTimeout(refreshSession, 0);
});

refreshSession();
