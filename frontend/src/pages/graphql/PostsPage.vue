<template>
  <div class="container py-4">

    <!-- ── Page header ──────────────────────────────────────────── -->
    <div class="d-flex align-items-center gap-2 mb-4">
      <i class="bi bi-file-richtext-fill fs-3 text-success"></i>
      <div>
        <h1 class="h3 mb-0">Posts</h1>
        <p class="text-muted small mb-0">
          GraphQL Paginated Query + Create &amp; Delete Mutations
        </p>
      </div>
    </div>

    <!-- ── Concept box ──────────────────────────────────────────── -->
    <div class="alert alert-success small mb-4">
      <strong>What's happening here?</strong>
      <ul class="mb-0 mt-1">
        <li><strong>@paginate</strong> — Lighthouse wraps results in <code>data[]</code>
            + <code>paginatorInfo</code>. You control page size with the <code>first</code> arg.</li>
        <li><strong>Mutation</strong> — <code>createPost</code> and <code>deletePost</code> hit
            Lighthouse's <code>@create</code> / <code>@delete</code> directives.</li>
        <li><strong>Cache update</strong> — After a mutation we call <code>refetch()</code>
            to re-run the query so the list stays in sync.</li>
      </ul>
    </div>

    <!-- ── Create post form ─────────────────────────────────────── -->
    <div class="card shadow-sm mb-4">
      <div class="card-header fw-semibold">
        <i class="bi bi-plus-circle me-2 text-success"></i>Create Post (Mutation)
      </div>
      <div class="card-body">
        <div class="row g-2">
          <div class="col-12 col-md-4">
            <label class="form-label small">Author (user_id)</label>
            <select v-model="form.user_id" class="form-select form-select-sm">
              <option value="">— pick a user —</option>
              <option v-for="u in usersResult?.users" :key="u.id" :value="u.id">
                {{ u.name }}
              </option>
            </select>
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label small">Title</label>
            <input v-model="form.title" type="text" class="form-control form-control-sm"
                   placeholder="My awesome post" />
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label small">Body</label>
            <input v-model="form.body" type="text" class="form-control form-control-sm"
                   placeholder="Post content…" />
          </div>
        </div>
        <button class="btn btn-success btn-sm mt-3"
                :disabled="createLoading || !form.user_id || !form.title || !form.body"
                @click="submitCreate">
          <span v-if="createLoading" class="spinner-border spinner-border-sm me-1"></span>
          Create Post
        </button>
        <div v-if="createError" class="text-danger small mt-2">{{ createError.message }}</div>
      </div>
    </div>

    <!-- ── Loading / error states ──────────────────────────────── -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-success"></div>
      <p class="mt-2 text-muted">Loading posts…</p>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      <i class="bi bi-exclamation-triangle me-2"></i>{{ error.message }}
    </div>

    <!-- ── Post list ────────────────────────────────────────────── -->
    <div v-else>
      <div class="d-flex justify-content-between align-items-center mb-3">
        <span class="text-muted small">
          Page {{ currentPage }} of {{ paginatorInfo?.lastPage ?? '?' }}
          · {{ paginatorInfo?.total ?? 0 }} total posts
        </span>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm"
                  :disabled="currentPage <= 1"
                  @click="currentPage--">
            <i class="bi bi-chevron-left"></i> Prev
          </button>
          <button class="btn btn-outline-secondary btn-sm"
                  :disabled="!paginatorInfo?.hasMorePages"
                  @click="currentPage++">
            Next <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>

      <div class="list-group shadow-sm">
        <div v-for="post in posts" :key="post.id"
             class="list-group-item list-group-item-action">
          <div class="d-flex justify-content-between align-items-start">
            <div class="flex-grow-1 me-3">
              <div class="fw-semibold mb-1">{{ post.title }}</div>
              <p class="text-muted small mb-1 text-truncate" style="max-width:500px">
                {{ post.body }}
              </p>
              <div class="d-flex gap-3 small text-muted">
                <span><i class="bi bi-person me-1"></i>{{ post.user.name }}</span>
                <span><i class="bi bi-chat me-1"></i>{{ post.comments.length }} comments</span>
                <span><i class="bi bi-clock me-1"></i>{{ formatDate(post.created_at) }}</span>
              </div>
            </div>
            <div class="d-flex gap-1">
              <router-link :to="{ name: 'graphql-comments', query: { post_id: post.id, title: post.title } }"
                           class="btn btn-outline-primary btn-sm">
                <i class="bi bi-chat-dots"></i>
              </router-link>
              <button class="btn btn-outline-danger btn-sm"
                      :disabled="deleteLoading"
                      @click="submitDelete(post.id)">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
/**
 * QUERIES used here:
 *   posts(first: 5, page: N) — paginated with @paginate directive
 *   users — for the create-form dropdown (reuses cached result)
 *
 * MUTATIONS used here:
 *   createPost — @create directive inserts a new Post row
 *   deletePost — @delete directive removes the post and returns it
 *
 * KEY CONCEPTS:
 *   useMutation returns a mutate function + loading/error state.
 *   After mutating we call refetch() to re-run the posts query.
 */
import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import { gql } from '@apollo/client/core'

// ── GraphQL Documents ─────────────────────────────────────────────────────────

const POSTS_QUERY = gql`
  query GetPosts($first: Int!, $page: Int) {
    posts(first: $first, page: $page) {
      data {
        id
        title
        body
        created_at
        user {
          id
          name
        }
        comments {
          id
        }
      }
      paginatorInfo {
        total
        currentPage
        lastPage
        hasMorePages
        perPage
      }
    }
  }
`

const USERS_QUERY = gql`
  query GetUsersForSelect {
    users { id name }
  }
`

const CREATE_POST = gql`
  mutation CreatePost($user_id: ID!, $title: String!, $body: String!) {
    createPost(user_id: $user_id, title: $title, body: $body) {
      id
      title
    }
  }
`

const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id) {
      id
      title
    }
  }
`

// ── Query state ───────────────────────────────────────────────────────────────

const currentPage = ref(1)
const PER_PAGE    = 5

const { result, loading, error, refetch } = useQuery(POSTS_QUERY, () => ({
  first: PER_PAGE,
  page:  currentPage.value,
}))

// When currentPage changes, variables update automatically (reactive getter above)

const posts         = computed(() => result.value?.posts?.data          ?? [])
const paginatorInfo = computed(() => result.value?.posts?.paginatorInfo ?? null)

// Fetch users just for the dropdown
const { result: usersResult } = useQuery(USERS_QUERY)

// ── Mutations ─────────────────────────────────────────────────────────────────

const { mutate: createPost, loading: createLoading, error: createError } = useMutation(CREATE_POST)
const { mutate: deletePost, loading: deleteLoading } = useMutation(DELETE_POST)

const form = ref({ user_id: '', title: '', body: '' })

async function submitCreate() {
  await createPost({
    user_id: form.value.user_id,
    title:   form.value.title,
    body:    form.value.body,
  })
  form.value = { user_id: '', title: '', body: '' }
  refetch()   // re-run the posts query to show the new post
}

async function submitDelete(id) {
  if (!confirm('Delete this post?')) return
  await deletePost({ id })
  refetch()
}

function formatDate(dt) {
  return new Date(dt).toLocaleDateString()
}
</script>
