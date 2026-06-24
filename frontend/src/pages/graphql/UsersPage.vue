<template>
  <div class="container py-4">

    <!-- ── Page header ──────────────────────────────────────────── -->
    <div class="d-flex align-items-center gap-2 mb-4">
      <i class="bi bi-people-fill fs-3 text-primary"></i>
      <div>
        <h1 class="h3 mb-0">Users</h1>
        <p class="text-muted small mb-0">
          GraphQL Query · <code>users { id name email role posts { id } comments { id } }</code>
        </p>
      </div>
    </div>

    <!-- ── Concept box ──────────────────────────────────────────── -->
    <div class="alert alert-info small mb-4">
      <strong>What's happening here?</strong>
      We send a <code>query</code> to <code>/graphql</code>.
      Lighthouse resolves <code>users</code> by calling <code>User::all()</code>,
      then for each user it lazy-loads <code>posts</code> and <code>comments</code>
      via the <code>@hasMany</code> directive. The shape of the response is
      <em>exactly</em> what we asked for — nothing more, nothing less.
    </div>

    <!-- ── Loading / error states ──────────────────────────────── -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary"></div>
      <p class="mt-2 text-muted">Executing GraphQL query…</p>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      <i class="bi bi-exclamation-triangle me-2"></i>
      <strong>GraphQL error:</strong> {{ error.message }}
    </div>

    <!-- ── Results ──────────────────────────────────────────────── -->
    <div v-else>
      <p class="text-muted mb-3">{{ result.users.length }} users returned</p>

      <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
        <div v-for="user in result.users" :key="user.id" class="col">
          <div class="card h-100 shadow-sm">
            <div class="card-body">
              <!-- Avatar + name -->
              <div class="d-flex align-items-center gap-3 mb-3">
                <div class="rounded-circle bg-primary text-white d-flex align-items-center
                            justify-content-center fw-bold"
                     style="width:42px;height:42px;font-size:1.1rem">
                  {{ user.name.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <div class="fw-semibold">{{ user.name }}</div>
                  <div class="text-muted small">{{ user.email }}</div>
                </div>
              </div>

              <!-- Role badge -->
              <span :class="roleBadge(user.role)" class="badge mb-2">
                {{ user.role }}
              </span>

              <!-- Nested relationship counts -->
              <div class="d-flex gap-3 mt-2">
                <span class="text-muted small">
                  <i class="bi bi-file-text me-1 text-primary"></i>
                  {{ user.posts.length }} posts
                </span>
                <span class="text-muted small">
                  <i class="bi bi-chat-dots me-1 text-success"></i>
                  {{ user.comments.length }} comments
                </span>
              </div>
            </div>
            <div class="card-footer text-muted small">
              ID: {{ user.id }} · joined {{ formatDate(user.created_at) }}
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
/**
 * GraphQL QUERY — useQuery composable from @vue/apollo-composable
 *
 * useQuery(QUERY_DOCUMENT) returns:
 *   result  → reactive ref with the response data (null until loaded)
 *   loading → reactive boolean
 *   error   → reactive Error or null
 *
 * The query runs automatically when the component mounts.
 * Apollo caches the result so navigating back is instant.
 */
import { useQuery } from '@vue/apollo-composable'
import { gql } from '@apollo/client/core'

// ── GraphQL Document ──────────────────────────────────────────────────────────
// gql`` is a tagged template literal that parses the string into a DocumentNode.
// Asking for nested fields (posts, comments) tells Lighthouse to join those
// relationships — this is the power of GraphQL over REST.
const USERS_QUERY = gql`
  query GetUsers {
    users {
      id
      name
      email
      role
      created_at
      posts {
        id
      }
      comments {
        id
      }
    }
  }
`

const { result, loading, error } = useQuery(USERS_QUERY)

// ── Helpers ───────────────────────────────────────────────────────────────────
function roleBadge(role) {
  return {
    admin:   'bg-danger',
    manager: 'bg-warning text-dark',
    user:    'bg-secondary',
  }[role] ?? 'bg-secondary'
}

function formatDate(dt) {
  return new Date(dt).toLocaleDateString()
}
</script>
