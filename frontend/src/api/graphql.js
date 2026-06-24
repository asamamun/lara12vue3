/**
 * Apollo Client — GraphQL client setup
 *
 * We point Apollo at the Lighthouse endpoint (/graphql).
 * The Vite proxy (vite.config.js) forwards /graphql → http://localhost:8000/graphql.
 *
 * Why InMemoryCache?
 *   Apollo caches every query result by type + id.
 *   Re-running the same query skips the network and returns cached data.
 */
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client/core'
import { DefaultApolloClient } from '@vue/apollo-composable'

// HTTP link — tells Apollo where to send queries
const httpLink = createHttpLink({
  uri: '/graphql',
})

// The cache — Apollo stores query results here keyed by __typename + id
const cache = new InMemoryCache()

// The client instance — import this into main.js to provide it app-wide
export const apolloClient = new ApolloClient({
  link: httpLink,
  cache,
})

// The Vue injection key — used by useQuery / useMutation composables
export { DefaultApolloClient }
