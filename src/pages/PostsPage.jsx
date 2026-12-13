import { useEffect, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import PostCard from '../components/PostCard';
import PostForm from '../components/PostForm';
import { CURRENT_TOPIC_POSTS } from '../data/currentTopicPosts';
import {
  createPost,
  deletePost,
  getPosts,
  getUsers,
  updatePost,
} from '../services/api';

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setFeedback(null);
      try {
        const [postsData, usersData] = await Promise.all([getPosts(), getUsers()]);
        if (active) {
          const apiPosts = Array.isArray(postsData) ? postsData : [];
          setPosts(apiPosts.length > 0 ? [...CURRENT_TOPIC_POSTS, ...apiPosts] : []);
          setUsers(Array.isArray(usersData) ? usersData : []);
        }
      } catch (err) {
        if (active) {
          setFeedback({
            type: 'error',
            message: err.message || 'No se pudieron cargar las publicaciones.',
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const usersById = users.reduce((acc, user) => {
    acc[user.id] = user;
    return acc;
  }, {});

  async function handleFormSubmit(formValues) {
    setIsSubmitting(true);
    try {
      if (editingPost) {
        const updated = await updatePost(editingPost.id, formValues);
        setPosts((prev) =>
          prev.map((item) =>
            item.id === editingPost.id ? { ...item, ...updated, ...formValues } : item
          )
        );
        setEditingPost(null);
        setFeedback({
          type: 'success',
          message: 'Publicación editada correctamente.',
        });
      } else {
        const created = await createPost(formValues);
        const newPost = {
          ...created,
          ...formValues,
          id: created?.id ? (posts.some((p) => p.id === created.id) ? Date.now() : created.id) : Date.now(),
        };
        setPosts((prev) => [newPost, ...prev]);
        setFeedback({
          type: 'success',
          message: 'Publicación creada correctamente.',
        });
      }
      return true;
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Ocurrió un error al guardar la publicación.',
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(postId) {
    try {
      await deletePost(postId);
      setPosts((prev) => prev.filter((item) => item.id !== postId));
      if (editingPost?.id === postId) {
        setEditingPost(null);
      }
      setFeedback({
        type: 'success',
        message: 'Publicación eliminada correctamente.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'No se pudo eliminar la publicación.',
      });
    }
  }

  function handleEditClick(post) {
    setEditingPost(post);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const query = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    if (!query) return true;
    const authorName = usersById[post.userId]?.name?.toLowerCase() || '';
    return (
      post.title?.toLowerCase().includes(query) ||
      post.body?.toLowerCase().includes(query) ||
      authorName.includes(query)
    );
  });

  return (
    <div>
      <header className="sticky-header">
        <div>
          <h1>Publicaciones</h1>
          <p className="sticky-subtitle">{posts.length} publicaciones en el feed</p>
        </div>
      </header>

      <AlertBanner
        type={feedback?.type}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <PostForm
        users={users}
        editingPost={editingPost}
        isSubmitting={isSubmitting}
        onSubmit={handleFormSubmit}
        onCancelEdit={() => setEditingPost(null)}
      />

      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Buscar publicaciones por título, contenido o autor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Buscar publicaciones"
        />
      </div>

      {loading ? (
        <LoadingState message="Cargando publicaciones..." />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          title="No hay publicaciones disponibles"
          description={
            query
              ? 'No encontramos publicaciones que coincidan con tu búsqueda.'
              : 'Todavía no hay publicaciones para mostrar.'
          }
          action={
            query ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSearch('')}
              >
                Limpiar búsqueda
              </button>
            ) : null
          }
        />
      ) : (
        <section aria-label="Lista de publicaciones">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              author={usersById[post.userId]}
              onEdit={handleEditClick}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}
    </div>
  );
}
