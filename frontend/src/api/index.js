import client from './client'

/* ===================== Auth ===================== */
export const authApi = {
  login: (data) => client.post('/auth/login', data),
  register: (data) => client.post('/auth/register', data),
}

/* ===================== Courses ===================== */
export const courseApi = {
  search: (params) => client.get('/courses', { params }),
  hot: () => client.get('/courses/hot'),
  detail: (id) => client.get(`/courses/${id}`),
  comments: (id) => client.get(`/courses/${id}/comments`),
  scoreDistribution: (id) => client.get(`/courses/${id}/score-distribution`),
  compare: (ids) => client.get('/courses/compare', { params: { ids: ids.join(',') } }),
}

/* ===================== Teachers / Institutions ===================== */
export const teacherApi = {
  list: (name) => client.get('/teachers', { params: { name } }),
  detail: (id) => client.get(`/teachers/${id}`),
  courses: (id) => client.get(`/teachers/${id}/courses`),
}

export const institutionApi = {
  list: (name) => client.get('/institutions', { params: { name } }),
  detail: (id) => client.get(`/institutions/${id}`),
}

/* ===================== Reviews ===================== */
export const reviewApi = {
  add: (data) => client.post('/reviews', data),
  update: (id, data) => client.put(`/reviews/${id}`, data),
  remove: (id) => client.delete(`/reviews/${id}`),
  mine: () => client.get('/reviews/mine'),
}

/* ===================== Favorites ===================== */
export const favoriteApi = {
  mine: () => client.get('/favorites'),
  check: (courseId) => client.get(`/favorites/check/${courseId}`),
  add: (courseId) => client.post('/favorites', { courseId }),
  remove: (courseId) => client.delete(`/favorites/${courseId}`),
  updateProgress: (courseId, progress) => client.put(`/favorites/${courseId}/progress`, { progress }),
}

/* ===================== Notes ===================== */
export const noteApi = {
  mine: () => client.get('/notes/mine'),
  add: (data) => client.post('/notes', data),
  update: (id, data) => client.put(`/notes/${id}`, data),
  remove: (id) => client.delete(`/notes/${id}`),
}

/* ===================== Recommend / Report / User ===================== */
export const recommendApi = {
  get: (params) => client.get('/recommend', { params }),
}

export const reportApi = {
  teacherStats: () => client.get('/reports/teacher-stats'),
}

export const userApi = {
  me: () => client.get('/users/me'),
  summary: () => client.get('/users/me/summary'),
  updateProfile: (data) => client.put('/users/me', data),
}

/* ===================== Admin ===================== */
export const adminApi = {
  createCourse: (data) => client.post('/admin/courses', data),
  updateCourse: (id, data) => client.put(`/admin/courses/${id}`, data),
  deleteCourse: (id) => client.delete(`/admin/courses/${id}`),
  createTeacher: (data) => client.post('/admin/teachers', data),
  updateTeacher: (id, data) => client.put(`/admin/teachers/${id}`, data),
  deleteTeacher: (id) => client.delete(`/admin/teachers/${id}`),
  createInstitution: (data) => client.post('/admin/institutions', data),
  updateInstitution: (id, data) => client.put(`/admin/institutions/${id}`, data),
  deleteInstitution: (id) => client.delete(`/admin/institutions/${id}`),
  listUsers: () => client.get('/admin/users'),
  createUser: (data) => client.post('/admin/users', data),
  updateUser: (id, data) => client.put(`/admin/users/${id}`, data),
  deleteUser: (id) => client.delete(`/admin/users/${id}`),
}
