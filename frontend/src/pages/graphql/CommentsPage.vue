<template>
  <div class="container py-4">

    <!-- ── Page header ──────────────────────────────────────────── -->
    <div class="d-flex align-items-center gap-2 mb-4">
      <i class="bi bi-chat-dots-fill fs-3 text-warning"></i>
      <div>
        <h1 class="h3 mb-0">Comments</h1>
        <p class="text-muted small mb-0">
          <span v-if="postTitle">on: <strong>{{ postTitle }}</strong></span>
          <span v-else>All comments · filter by post below</span>
          &nbsp;—&nbsp;GraphQL Query with <code>@eq</code> filter + Mutations
        </p>
      </div>
    </div>

    <!-- ── Concept box ──────────────────────────────────────────── -->
    <div class="alert alert-warning small mb-4">
      <strong>What's happening here?</strong>
      The <code>comments(post_id: ID @eq)</code> query uses Lighthouse's
      <code>@eq</code> directive to automatically add a <code>WHERE post_id = ?</code>
      clause. No custom resolver needed — the directive does it for you.
      Nested <code>user { name }</code> and <code>post { title }</code>
      come from <code>@belongsTo</code> directives in the schema.
    </div>

    <!-- ── Filters ──────────────────────────────────────────────── -->
    <div class="card shadow-sm mb-4">
      <div class="card-body d-flex gap-3 align-items-end flex-wrap">
        <div>
          <label class="form-label small mb-1">Filter by Post</label>
          <select v-model="selectedPostId" class="form-select form-select-sm" style="width:260px">
            <option value="">— all posts —</option>
            <option v-for="p in postsResult?.posts?.data" :key="p.id" :value="p.id">
              #{{ p.id }} {{ p.title.substring(0, 40) }}…
            </option>
          </select>
        </div>
        <button class="btn btn-outline-secondary btn-sm" @click="selectedPostId = ''">
          Clear filter
        </button>
      </div>
    </div>

    <!-- ── Add comment form ─────────────────────────────────────── -->
    <div class="card shadow-sm mb-4">
      <div class="card-header fw-semibold">
        <i class="bi bi-plus-circle me-2 text-warning"></i>Add Comment (Mutation)
      </div>
      <div class="card-body">
        <div class="row g-2">
          <div class="col-12 col-md-4">
            <label class="form-label small">Post</label>
            <select v-model="form.post_id" class="form-select form-select-sm">
              <option value="">— pick a post —</option>
              <option v-for="p in postsResult?.posts?.data" :key="p.id" :value="p.id">
                {{ p.title.substring(0, 40) }}…
              </option>
            </select>
          </div>
          <div class="col-12 col-md-3">
            <label class="form-label small">User</label>
            <select v-model="form.user_id" class="form-select form-select-sm">
              <option value="">— pick a user —</option>
              <option v-for="u in usersResult?.users" :key="u.id" :value="u.id">
                {{ u.name }}
              </option>
            </select>
          </div>
          <div class="col-12 col-md-5">
            <label class="form-label small">Comment</label>
            <input v-model="form.body" type="text" class="form-control form-control-sm"
                   placeholder="Write a comment…" />
          </div>
        </div>
        <button class="btn btn-warning btn-sm mt-3"
                :disabled="createLoading || !form.post_id || !form.user_id || !form.body"
                @click="submitCreate">
          <span v-if="createLoading" class="spinner-border spinner-border-sm me-1"></span>
          Add Comment
        </button>
        <div v-if="createError" class="text-danger small mt-2">{{ createError.message }}</div>
      </div>
    </div>

    <!-- ── Loading / error ──────────────────────────────────────── -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-warning"></div>
      <p class="mt-2 text-muted">Loading comments…</p>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      {{ error.message }}
    </div>

    <!-- ── Comments list ────────────────────────────────────────── -->
    <div v-else>
      <p class="text-muted mb-3">{{ comments.length }} comment(s) found</p>

      <div class="list-group shadow-sm">
        <div v-for="comment in comments" :key="comment.id"
             class="list-group-item">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <div class="fw-semibold small text-primary mb-1">
                <i class="bi bi-person me-1"></i>{{ comment.user.name }}
                <span class="text-muted fw-normal">
                  on <em>{{ comment.post.title.substring(0, 50) }}</em>
                </span>
              </div>
              <p class="mb-0">{{ comment.body }}</p>
              <div class="text-muted small mt-1">
                <i class="bi bi-clock me-1"></i>{{ formatDate(comment.created_at) }}
              </div>
            </div>
            <button class="btn btn-outline-danger btn-sm ms-3"
                    :disabled="deleteLoading"
                    @click="submitDelete(comment.id)">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>

        <div v-if="!comments.length" class="list-group-item text-muted text-center py-4">
          No comments found.
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
/**
 * QUERY: comments(post_id: ID @eq)
 *   When post_id is provided, Lighthouse adds WHERE post_id = ? automatically.
 *   When it's null/omitted, all comments are returned.
 *
 * RELATIONSHIP RESOLVERS:
 *   comment.user  ← @belongsTo  (lazy loaded via User::find)
 *   comment.post  ← @belongsTo  (lazy loaded via Post::find)
 *
 * MUTATIONS:
 *   createComment — @create inserts the row
 *   deleteComment — @delete removes it
 */
import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import { gql } from '@apollo/client/core'
import { useRoute } from 'vue-router'

const route = useRoute()

// Pre-select post from query params (navigated from Posts page)
const selectedPostId = ref(route.query.post_id ?? '')
const postTitle      = ref(route.query.title   ?? '')

// ── GraphQL Documents ─────────────────────────────────────────────────────────

const COMMENTS_QUERY = gql`
  query GetComments($post_id: ID) {
    comments(post_id: $post_id) {
      id
      body
      created_at
      user {
        id
        name
      }
      post {
        id
        title
      }
    }
  }
`

const POSTS_QUERY = gql`
  query GetPostsForSelect {
    posts(first: 100) {
      data { id title }
    }
  }
`

const USERS_QUERY = gql`
  query GetUsersForCommentForm {
    users { id name }
  }
`

const CREATE_COMMENT = gql`
  mutation CreateComment($post_id: ID!, $user_id: ID!, $body: String!) {
    createComment(post_id: $post_id, user_id: $user_id, body: $body) {
      id
      body
    }
  }
`

const DELETE_COMMENT = gql`
  mutation DeleteComment($id: ID!) {
    deleteComment(id: $id) {
      id
    }
  }
`

// ── Query state ───────────────────────────────────────────────────────────────

// Variables are a reactive getter — when selectedPostId changes, the query re-runs
const { result, loading, error, refetch } = useQuery(COMMENTS_QUERY, () => ({
  post_id: selectedPostId.value || null,
}))

const comments = computed(() => result.value?.comments ?? [])

const { result: postsResult } = useQuery(POSTS_QUERY)
const { result: usersResult } = useQuery(USERS_QUERY)

// ── Mutations ─────────────────────────────────────────────────────────────────

const { mutate: createComment, loading: createLoading, error: createError } = useMutation(CREATE_COMMENT)
const { mutate: deleteComment, loading: deleteLoading } = useMutation(DELETE_COMMENT)

const form = ref({
  post_id: selectedPostId.value,
  user_id: '',
  body: '',
})

async function submitCreate() {
  await createComment(form.value)
  form.value = { post_id: form.value.post_id, user_id: '', body: '' }
  refetch()
}

async function submitDelete(id) {
  if (!confirm('Delete this comment?')) return
  await deleteComment({ id })
  refetch()
}

function formatDate(dt) {
  return new Date(dt).toLocaleDateString()
}
</script>
