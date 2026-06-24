# GraphQL Backend — Laravel + Lighthouse

How the backend works, from HTTP request to database and back.

---

## The big picture

```
Browser / Apollo Client
        │
        │  POST /graphql
        │  { "query": "{ users { id name posts { id } } }" }
        ▼
Laravel HTTP kernel (routes/web.php not involved — Lighthouse registers its own route)
        │
        ▼
Lighthouse GraphQL Server
        │  reads schema.graphql
        │  matches field names → directives → Eloquent models
        ▼
MySQL / MariaDB
        │
        ▼
JSON response shaped exactly like the query
```

Lighthouse is a Laravel package. After `composer require nuwave/lighthouse` it
self-registers a route at `POST /graphql` automatically — no entry in `routes/api.php`
needed.

---

## 1. The Schema — `graphql/schema.graphql`

The schema is the **contract** between frontend and backend. It answers:
- What types of data exist?
- What can you query?
- What can you mutate?

### Scalars

```graphql
scalar DateTime @scalar(class: "Nuwave\\Lighthouse\\Schema\\Types\\Scalars\\DateTime")
```

GraphQL's built-in scalars are `String`, `Int`, `Float`, `Boolean`, `ID`.
`DateTime` is not built-in, so Lighthouse provides a custom scalar class that
handles serialization/deserialization of PHP Carbon objects ↔ date strings.

---

### Types

A **Type** maps directly to an Eloquent model. Think of it as the GraphQL
equivalent of a database table definition.

```graphql
type User {
    id: ID!
    name: String!
    email: String!
    role: String!
    created_at: DateTime!
    posts: [Post!]! @hasMany
    comments: [Comment!]! @hasMany
}
```

**Reading the syntax:**
| Symbol | Meaning |
|--------|---------|
| `String!` | Required — never null |
| `String` | Nullable — may be null |
| `[Post!]!` | Non-null array of non-null Post objects |
| `@hasMany` | Lighthouse directive — calls `$user->posts()` |

**The `!` matters.** If a field is `String!` and Lighthouse returns `null`,
GraphQL will throw an error. Fields like `email_verified_at` that can be null
should be `DateTime` (without `!`).

---

### Directives — the magic of Lighthouse

A **directive** is an `@annotation` in the schema that tells Lighthouse what to
do without you writing a PHP resolver. This is the biggest difference from
standard GraphQL servers.

#### Relationship directives on Types

| Directive | Eloquent method it calls | Use case |
|-----------|--------------------------|----------|
| `@hasMany` | `$model->relationship()` | One-to-many (user → posts) |
| `@belongsTo` | `$model->relationship()` | Inverse (post → user) |
| `@hasOne` | `$model->relationship()` | One-to-one |
| `@belongsToMany` | `$model->relationship()` | Many-to-many |

```graphql
type Post {
    user: User! @belongsTo       # calls Post::user() in the model
    comments: [Comment!]! @hasMany  # calls Post::comments() in the model
}
```

Lighthouse matches the directive to the method on your Eloquent model **by the
field name**. The field `user` maps to the `user()` method on the `Post` model.
If your field and method names differ, use `@belongsTo(relation: "author")`.

---

### Queries

```graphql
type Query {
    users: [User!]! @all
    user(id: ID! @eq): User @find
    posts(first: Int! = 10, page: Int): [Post!]! @paginate
    comments(post_id: ID @eq): [Comment!]! @all
}
```

#### @all

```graphql
users: [User!]! @all
```

Lighthouse calls `User::all()` — returns every row. Equivalent to:

```php
// What Lighthouse does internally:
return User::all();
```

#### @find

```graphql
user(id: ID! @eq): User @find
```

`@find` calls `User::where('id', $id)->first()`. Returns the model or `null`.
`@eq` on the argument means "turn this argument into a `WHERE id = ?` clause".

```php
// Equivalent:
return User::where('id', $id)->first();
```

#### @paginate

```graphql
posts(first: Int! = 10, page: Int): [Post!]! @paginate
```

`@paginate` wraps the results in a paginator. When you query `posts`, the
response shape becomes:

```json
{
  "posts": {
    "data": [ ...posts... ],
    "paginatorInfo": {
      "total": 26,
      "currentPage": 1,
      "lastPage": 6,
      "hasMorePages": true,
      "perPage": 5
    }
  }
}
```

Lighthouse generates the `paginatorInfo` type automatically — you don't define
it in the schema. The `first` argument controls page size, `page` controls which
page.

```php
// Equivalent:
return Post::paginate($first, ['*'], 'page', $page);
```

#### @eq (argument directive)

```graphql
comments(post_id: ID @eq): [Comment!]! @all
```

`@eq` sits on an **argument**, not a field. It transforms the argument into a
`WHERE` clause. Passing `post_id: 3` generates `WHERE post_id = 3`.

If `post_id` is omitted, the `WHERE` clause is not added and all comments are
returned.

```php
// With post_id: 3 → WHERE post_id = 3
Comment::where('post_id', 3)->get();

// Without post_id → no WHERE
Comment::all();
```

---

### Mutations

```graphql
type Mutation {
    createPost(user_id: ID!, title: String!, body: String!): Post! @create
    updatePost(id: ID!, title: String, body: String): Post @update
    deletePost(id: ID!): Post @delete
}
```

#### @create

```graphql
createPost(user_id: ID!, title: String!, body: String!): Post! @create
```

Lighthouse calls `Post::create($args)` where `$args` is the map of all
arguments passed. The fields must be in `$fillable` on the model — otherwise
they are silently ignored.

```php
// Equivalent:
return Post::create([
    'user_id' => $user_id,
    'title'   => $title,
    'body'    => $body,
]);
```

#### @update

```graphql
updatePost(id: ID!, title: String, body: String): Post @update
```

Lighthouse finds the model by `id`, then calls `fill()` + `save()` with only
the provided arguments. Null/omitted arguments are not written. Returns the
updated model or `null` if not found.

```php
// Equivalent:
$post = Post::findOrFail($id);
$post->fill(['title' => $title, 'body' => $body]);
$post->save();
return $post;
```

#### @delete

```graphql
deletePost(id: ID!): Post @delete
```

Finds the model by `id`, deletes it, and returns the deleted model so the
client can remove it from the UI.

```php
// Equivalent:
$post = Post::findOrFail($id);
$post->delete();
return $post; // the deleted object, useful for cache removal on the frontend
```

---

## 2. Eloquent Models

The models are standard Laravel Eloquent — **no GraphQL code inside them**.
Lighthouse discovers relationships through the method names you declare.

### User.php

```php
public function posts(): HasMany
{
    return $this->hasMany(Post::class);
}

public function comments(): HasMany
{
    return $this->hasMany(Comment::class);
}
```

When Lighthouse resolves `user { posts { id } }`, it calls `$user->posts`
which triggers the `posts()` relationship. Lighthouse batches these using a
**Deferred Execution** / DataLoader pattern internally to avoid N+1 queries.

### Post.php

```php
protected $fillable = ['user_id', 'title', 'body'];

public function user(): BelongsTo
{
    return $this->belongsTo(User::class);
}

public function comments(): HasMany
{
    return $this->hasMany(Comment::class);
}
```

`$fillable` is critical for `@create` and `@update` — if a field isn't listed
here, Lighthouse cannot mass-assign it.

### Comment.php

```php
protected $fillable = ['post_id', 'user_id', 'body'];

public function post(): BelongsTo { ... }
public function user(): BelongsTo { ... }
```

---

## 3. Database Schema

```
users
  id, name, email, password, role, created_at, updated_at

posts
  id, user_id (FK → users.id), title, body, created_at, updated_at

comments
  id, post_id (FK → posts.id), user_id (FK → users.id), body, created_at, updated_at
```

The relationship chain: **User → Posts → Comments**, and **User → Comments**
directly. A comment belongs to both a post and a user independently.

---

## 4. How a request flows — step by step

### Example: Fetch posts page 2

**Request sent by Apollo (POST /graphql):**
```json
{
  "query": "query GetPosts($first: Int!, $page: Int) { posts(first: $first, page: $page) { data { id title user { name } comments { id } } paginatorInfo { total currentPage hasMorePages } } }",
  "variables": { "first": 5, "page": 2 }
}
```

**What Lighthouse does:**
1. Parses the query string into an AST
2. Finds the `posts` field in `type Query`
3. Sees `@paginate` → calls `Post::paginate(5, ['*'], 'page', 2)`
4. For each post, sees `user { name }` → sees `@belongsTo` on `user` field → calls `$post->user`
5. For each post, sees `comments { id }` → sees `@hasMany` on `comments` field → calls `$post->comments`
6. Serializes only the fields that were requested (`id`, `title`, `user.name`, `comments.id`)
7. Wraps in `paginatorInfo`
8. Returns JSON

**Response:**
```json
{
  "data": {
    "posts": {
      "data": [
        {
          "id": "6",
          "title": "Some title",
          "user": { "name": "Test User" },
          "comments": [{ "id": "1" }, { "id": "2" }]
        }
      ],
      "paginatorInfo": {
        "total": 26,
        "currentPage": 2,
        "hasMorePages": true
      }
    }
  }
}
```

Notice: only the fields you asked for come back. If you didn't ask for `body`,
it is never sent. This is GraphQL's core value proposition over REST.

---

### Example: Create a post (Mutation)

**Request:**
```json
{
  "query": "mutation CreatePost($user_id: ID!, $title: String!, $body: String!) { createPost(user_id: $user_id, title: $title, body: $body) { id title } }",
  "variables": { "user_id": "1", "title": "Hello", "body": "World" }
}
```

**What Lighthouse does:**
1. Finds `createPost` in `type Mutation`
2. Sees `@create` → calls `Post::create(['user_id' => 1, 'title' => 'Hello', 'body' => 'World'])`
3. Returns the new `Post` model, serialized to only `{ id, title }`

**Response:**
```json
{
  "data": {
    "createPost": {
      "id": "27",
      "title": "Hello"
    }
  }
}
```

---

## 5. CORS Configuration

Lighthouse registers `/graphql` outside of the `api/*` prefix, so you must
explicitly allow it in `config/cors.php`:

```php
'paths' => ['api/*', 'sanctum/csrf-cookie', 'graphql'],
```

Without this, browser requests from `localhost:5173` to `localhost:8000/graphql`
would be blocked by CORS policy.

---

## 6. Directive cheat sheet

| Directive | Where used | What it does |
|-----------|-----------|--------------|
| `@all` | Query field | `Model::all()` |
| `@find` | Query field | `Model::where()->first()` |
| `@paginate` | Query field | `Model::paginate()` with paginatorInfo |
| `@create` | Mutation field | `Model::create($args)` |
| `@update` | Mutation field | `Model::find($id)->fill()->save()` |
| `@delete` | Mutation field | `Model::find($id)->delete()` |
| `@eq` | Argument | Adds `WHERE arg = value` |
| `@hasMany` | Type field | Calls `$model->relationship()` (1→many) |
| `@belongsTo` | Type field | Calls `$model->relationship()` (many→1) |
| `@scalar` | Scalar | Points to a PHP class for serialize/parse |

---

## 7. When do you need a custom resolver?

The Lighthouse directives cover most CRUD. You write a custom PHP resolver when:
- Business logic is needed before/after the database operation
- The data doesn't map 1:1 to a single model
- You need to call external services
- Authentication/authorization checks beyond simple guards

A custom resolver would be a class in `app/GraphQL/Queries/` or
`app/GraphQL/Mutations/` referenced in the schema with `@field(resolver: "App\\GraphQL\\Mutations\\MyMutation")`.

For this project, zero custom resolvers were needed — directives handled everything.
