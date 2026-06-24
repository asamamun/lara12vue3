# GraphQL Frontend — Vue 3 + Apollo Client

How the frontend sends queries and mutations to Lighthouse and renders the results.

---

## The big picture

```
Vue Component
    │  useQuery(QUERY_DOC)
    │  useMutation(MUTATION_DOC)
    ▼
@vue/apollo-composable
    │  wraps Apollo Client, exposes reactive refs
    ▼
Apollo Client  (src/api/graphql.js)
    │  InMemoryCache  ← stores results keyed by __typename + id
    │  HttpLink       ← POST /graphql
    ▼
Vite Dev Proxy  (vite.config.js)
    │  /graphql → http://localhost:8000/graphql
    ▼
Lighthouse (Laravel backend)
```

---

## 1. Setup — `src/api/graphql.js`

```js
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client/core'
import { DefaultApolloClient } from '@vue/apollo-composable'

const httpLink = createHttpLink({ uri: '/graphql' })
const cache    = new InMemoryCache()

export const apolloClient = new ApolloClient({ link: httpLink, cache })
export { DefaultApolloClient }
```

Three pieces:

### HttpLink
Tells Apollo where to send every request. `/graphql` is a relative URL —
the Vite proxy rewrites it to `http://localhost:8000/graphql` during
development. In production, serve both apps from the same origin and this
just works.

### InMemoryCache
Apollo's built-in cache. After the first query, results are stored in memory
keyed by `__typename` + `id`. The second visit to the same page returns
cached data instantly with no network request.

### DefaultApolloClient
An injection key used by `@vue/apollo-composable`. By providing the client
at the app root, every `useQuery` / `useMutation` call anywhere in the app
finds the same client automatically.

---

## 2. Providing Apollo to the app — `src/main.js`

```js
import { apolloClient, DefaultApolloClient } from './api/graphql'

const app = createApp(App)

// Provide once at the root — all components can now call useQuery/useMutation
app.provide(DefaultApolloClient, apolloClient)

app.use(createPinia())
app.use(router)
app.mount('#app')
```

This is Vue's standard `provide/inject` pattern. Apollo composables use
`inject(DefaultApolloClient)` internally — you never call `inject` yourself.

---

## 3. Vite proxy — `vite.config.js`

```js
server: {
  proxy: {
    '/graphql': { target: 'http://localhost:8000', changeOrigin: true },
    '/api':     { target: 'http://localhost:8000', changeOrigin: true },
    '/sanctum': { target: 'http://localhost:8000', changeOrigin: true },
  }
}
```

The browser talks only to `localhost:5173` (Vite). Vite forwards `/graphql`
requests to `localhost:8000` (Laravel). This keeps all requests same-origin
from the browser's perspective, which also avoids CORS issues.

In production you would configure your web server (nginx/Apache) to do the
same forwarding.

---

## 4. Writing GraphQL documents — `gql`

```js
import { gql } from '@apollo/client/core'

const USERS_QUERY = gql`
  query GetUsers {
    users {
      id
      name
      email
      role
      created_at
      posts { id }
      comments { id }
    }
  }
`
```

`gql` is a **tagged template literal**. It parses the GraphQL string at
module load time into a `DocumentNode` object that Apollo understands.
Storing the document in a `const` outside the component means it's parsed
once, not on every render.

**Naming queries** (`query GetUsers`) is optional but important for:
- Apollo DevTools identification
- Cache key disambiguation
- Error messages in the console

---

## 5. Queries — `useQuery`

### Basic query (UsersPage.vue)

```js
const { result, loading, error } = useQuery(USERS_QUERY)
```

`useQuery` returns three reactive refs:

| Ref | Type | Value |
|-----|------|-------|
| `result` | `Ref<T \| null>` | The response data, `null` until loaded |
| `loading` | `Ref<boolean>` | `true` while the network request is in flight |
| `error` | `Ref<ApolloError \| null>` | Any GraphQL or network error |

The query **executes automatically** when the component mounts. You don't
call anything — just destructure and use the refs in the template.

In the template:
```html
<div v-if="loading">spinner...</div>
<div v-else-if="error">{{ error.message }}</div>
<div v-else>
  {{ result.users.length }} users
</div>
```

Because `result` starts as `null`, always use optional chaining: `result.value?.users`.

---

### Query with reactive variables (PostsPage.vue)

```js
const currentPage = ref(1)

const { result, loading, error, refetch } = useQuery(POSTS_QUERY, () => ({
  first: 5,
  page:  currentPage.value,
}))
```

The second argument to `useQuery` is the **variables**. When you pass a
**function** (getter) instead of a plain object, Apollo watches it reactively.
Whenever `currentPage.value` changes, the query automatically re-runs with
the new `page` value — no manual triggering needed.

This is how pagination works:
```js
// clicking Prev/Next just changes the ref:
currentPage.value++
// Apollo sees the change, re-runs the query, result updates automatically
```

---

### Accessing paginated data

```js
const posts         = computed(() => result.value?.posts?.data          ?? [])
const paginatorInfo = computed(() => result.value?.posts?.paginatorInfo ?? null)
```

When `@paginate` is used on the backend, the response shape changes — the
data is wrapped:

```json
{
  "posts": {
    "data": [ ...the actual posts... ],
    "paginatorInfo": { "total": 26, "currentPage": 1, "hasMorePages": true ... }
  }
}
```

So you must go one level deeper: `result.value.posts.data` for items,
`result.value.posts.paginatorInfo` for pagination metadata.

---

### Query with reactive filter (CommentsPage.vue)

```js
const selectedPostId = ref('')

const { result, loading, error, refetch } = useQuery(COMMENTS_QUERY, () => ({
  post_id: selectedPostId.value || null,
}))
```

Same reactive-variable pattern. When the user changes the dropdown,
`selectedPostId` updates, the getter re-runs, Apollo sends a new query
with `post_id: 5` (or omits it when empty), and the list updates.

The backend `@eq` directive translates the `post_id` argument into a
`WHERE post_id = ?` clause automatically. When `post_id` is `null`, the
clause is omitted and all comments are returned.

---

### `refetch`

```js
const { result, refetch } = useQuery(POSTS_QUERY, variables)

// After a mutation, force a fresh network request:
await createPost(variables)
refetch()
```

`refetch()` bypasses the cache and re-runs the query against the network.
This is the simplest way to keep the list in sync after a create or delete.

A more advanced approach is to update the Apollo cache directly after a
mutation (using `update` callback in `useMutation`), but `refetch()` is
easier to understand and perfectly fine for a learning project.

---

## 6. Mutations — `useMutation`

### Basic mutation (PostsPage.vue)

```js
const CREATE_POST = gql`
  mutation CreatePost($user_id: ID!, $title: String!, $body: String!) {
    createPost(user_id: $user_id, title: $title, body: $body) {
      id
      title
    }
  }
`

const { mutate: createPost, loading: createLoading, error: createError } =
  useMutation(CREATE_POST)
```

`useMutation` returns:

| Name | Type | Description |
|------|------|-------------|
| `mutate` | `function` | Call this to actually execute the mutation |
| `loading` | `Ref<boolean>` | `true` while waiting for the response |
| `error` | `Ref<ApolloError \| null>` | Any error that occurred |

Unlike `useQuery`, mutations do **not** run automatically. You call `mutate()`
explicitly:

```js
async function submitCreate() {
  await createPost({
    user_id: form.value.user_id,
    title:   form.value.title,
    body:    form.value.body,
  })
  refetch()  // refresh the list
}
```

---

### Multiple mutations in one component

```js
const { mutate: createPost, loading: createLoading, error: createError } =
  useMutation(CREATE_POST)

const { mutate: deletePost, loading: deleteLoading } =
  useMutation(DELETE_POST)
```

You can call `useMutation` as many times as you need. Rename `mutate` and
`loading` with destructuring aliases to keep them distinct.

---

### What to ask for in a mutation response

```graphql
mutation DeletePost($id: ID!) {
  deletePost(id: $id) {
    id      # ← ask for the id of the deleted record
    title   # ← optionally the title for a toast message
  }
}
```

You always specify what fields to return from a mutation. The Lighthouse
`@delete` directive returns the deleted model before removal, so you can:
- Show a "Post X was deleted" toast
- Remove it from the Apollo cache manually
- Log it for undo functionality

---

## 7. The gql document pattern — why it matters

```js
// ✅ Defined outside the component — parsed ONCE at module load time
const USERS_QUERY = gql`query GetUsers { users { id name } }`

export default {
  setup() {
    // ✅ Uses the pre-parsed DocumentNode
    const { result } = useQuery(USERS_QUERY)
  }
}
```

If you write the `gql` string inside `setup()` or inside a function, it
gets re-parsed on every call. Defining it as a module-level constant is
the standard pattern.

---

## 8. Full data flow — step by step

### Scenario: User visits Posts page, clicks Next page

```
1. Component mounts
   └─ useQuery(POSTS_QUERY, () => ({ first: 5, page: 1 }))
   └─ loading = true

2. Apollo checks InMemoryCache
   └─ Cache miss (first visit)
   └─ Sends POST to /graphql with query + { first:5, page:1 }

3. Vite proxy forwards to localhost:8000/graphql

4. Lighthouse resolves → Post::paginate(5, page=1)
   └─ Returns 5 posts + paginatorInfo

5. Apollo stores result in InMemoryCache
   └─ loading = false
   └─ result.value = { posts: { data: [...], paginatorInfo: {...} } }

6. Template re-renders with posts

7. User clicks "Next"
   └─ currentPage.value++ (now 2)
   └─ useQuery variable getter runs: { first:5, page:2 }
   └─ Apollo sends new POST /graphql with page:2

8. Response comes back
   └─ result.value updated with page 2 data
   └─ Template re-renders

9. User clicks "Prev" (back to page 1)
   └─ currentPage.value-- (back to 1)
   └─ Apollo checks cache — HIT (page 1 was cached in step 5)
   └─ result.value updated instantly from cache, no network request
```

---

### Scenario: User creates a post

```
1. User fills form, clicks "Create Post"
   └─ submitCreate() called

2. createPost({ user_id: 1, title: "Hi", body: "World" })
   └─ createLoading = true
   └─ Apollo sends POST /graphql
      { "query": "mutation CreatePost...", "variables": { ... } }

3. Lighthouse runs @create → Post::create([...])
   └─ Returns new Post { id: 27, title: "Hi" }

4. createLoading = false
   └─ form reset to empty

5. refetch() called
   └─ Re-runs POSTS_QUERY bypassing cache
   └─ New post now appears in the list
```

---

## 9. Key differences from REST (Axios)

| | REST (what you had before) | GraphQL (what's new) |
|--|---------------------------|----------------------|
| Endpoint | Multiple: `/api/posts`, `/api/users` | Single: `POST /graphql` |
| Response shape | Fixed by the server | You define it in the query |
| Getting nested data | Multiple round trips or custom endpoints | One query with nested fields |
| Over-fetching | Server returns all fields always | You get only what you ask for |
| Under-fetching | Need another request for related data | Request relations in same query |
| Loading state | Manual `ref(false)` + try/catch | `loading` ref from `useQuery` |
| Caching | None (or manual) | Automatic `InMemoryCache` |
| Type safety | None | Schema enforces types |

---

## 10. File reference

| File | Purpose |
|------|---------|
| `src/api/graphql.js` | Apollo Client + HttpLink + cache setup |
| `src/main.js` | `app.provide(DefaultApolloClient, apolloClient)` |
| `vite.config.js` | Proxy `/graphql` → Laravel dev server |
| `src/pages/graphql/UsersPage.vue` | `useQuery` with nested relationships |
| `src/pages/graphql/PostsPage.vue` | `@paginate`, reactive variables, create + delete mutations |
| `src/pages/graphql/CommentsPage.vue` | `@eq` filter, reactive filter, create + delete mutations |

---

## 11. Quick composable cheat sheet

```js
// READ data
const { result, loading, error, refetch } = useQuery(QUERY_DOC)
const { result, loading, error, refetch } = useQuery(QUERY_DOC, variables)
const { result, loading, error, refetch } = useQuery(QUERY_DOC, () => ({ id: id.value }))

// WRITE data
const { mutate, loading, error } = useMutation(MUTATION_DOC)
await mutate({ arg1: value1, arg2: value2 })

// Access data safely (result starts null)
const items = computed(() => result.value?.items ?? [])

// Force refresh after mutation
refetch()
```
