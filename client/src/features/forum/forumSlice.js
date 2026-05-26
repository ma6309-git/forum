import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// --- Thunks ---
export const fetchCategories = createAsyncThunk('forum/fetchCategories', async (_, thunkAPI) => {
    try {
        const response = await api.get('/forum/categories');
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const createCategory = createAsyncThunk('forum/createCategory', async (categoryData, thunkAPI) => {
    try {
        const response = await api.post('/forum/categories', categoryData);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const fetchDiscussions = createAsyncThunk('forum/fetchDiscussions', async (categoryId, thunkAPI) => {
    try {
        const response = await api.get(`/forum/discussions/${categoryId}`);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const fetchAllDiscussions = createAsyncThunk('forum/fetchAllDiscussions', async (_, thunkAPI) => {
    try {
        const response = await api.get('/forum/discussions/all/global');
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const createDiscussion = createAsyncThunk('forum/createDiscussion', async (discData, thunkAPI) => {
    try {
        const response = await api.post('/forum/discussions', discData);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const fetchComments = createAsyncThunk('forum/fetchComments', async (discussionId, thunkAPI) => {
    try {
        const response = await api.get(`/forum/comments/${discussionId}`);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const createComment = createAsyncThunk('forum/createComment', async (commentData, thunkAPI) => {
    try {
        const response = await api.post('/forum/comments', commentData);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const likeComment = createAsyncThunk('forum/likeComment', async (id, thunkAPI) => {
    try {
        const response = await api.put(`/forum/comments/${id}/like`);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const markAsRead = createAsyncThunk('forum/markAsRead', async (discussionId, thunkAPI) => {
    try {
        const response = await api.post(`/forum/discussions/${discussionId}/read`);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.message); }
});

export const markCategoryAsRead = createAsyncThunk('forum/markCategoryAsRead', async (categoryId, thunkAPI) => {
    try {
        await api.post(`/forum/categories/${categoryId}/read`);
        return categoryId;
    } catch (error) { return thunkAPI.rejectWithValue(error.message); }
});

export const deleteCategory = createAsyncThunk('forum/deleteCategory', async (id, thunkAPI) => {
    try {
        await api.delete(`/forum/categories/${id}`);
        return id;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const fetchReports = createAsyncThunk('forum/fetchReports', async (_, thunkAPI) => {
    try {
        const response = await api.get('/admin/reports');
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const resolveReport = createAsyncThunk('forum/resolveReport', async (id, thunkAPI) => {
    try {
        await api.put(`/admin/reports/${id}/resolve`);
        return id;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

export const toggleCommentRelevance = createAsyncThunk('forum/toggleCommentRelevance', async (commentId, thunkAPI) => {
    try {
        const response = await api.put(`/admin/comment/${commentId}/relevant`);
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response?.data?.msg); }
});

const forumSlice = createSlice({
    name: 'forum',
    initialState: {
        categories: [],
        discussions: [],
        searchPool: [],
        comments: [],
        reports: [],
        activeCategory: null,
        loading: false,
        error: null
    },
    reducers: {
        setActiveCategory: (state, action) => { state.activeCategory = action.payload; }
    },
    extraReducers: (builder) => {
        builder
            // קטגוריות
            .addCase(fetchCategories.pending, (state) => { state.loading = true; })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.categories = action.payload;
                state.loading = false;
            })
            .addCase(createCategory.fulfilled, (state, action) => {
                state.categories.push(action.payload);
            })
            .addCase(deleteCategory.fulfilled, (state, action) => {
                state.categories = state.categories.filter(c => c._id !== action.payload && c.parentId !== action.payload);
            })
            .addCase(markCategoryAsRead.fulfilled, (state, action) => {
                const cat = state.categories.find(c => c._id === action.payload);
                if (cat) cat.isUnread = false;
            })

            // דיונים
            .addCase(fetchDiscussions.pending, (state) => { state.loading = true; })
            .addCase(fetchDiscussions.fulfilled, (state, action) => {
                state.discussions = action.payload;
                state.loading = false;
            })
            .addCase(fetchAllDiscussions.fulfilled, (state, action) => {
                state.searchPool = action.payload;
                state.loading = false;
            })
            .addCase(createDiscussion.fulfilled, (state, action) => {
                state.discussions.unshift(action.payload);
                state.searchPool.unshift(action.payload);
            })
            .addCase(markAsRead.fulfilled, (state, action) => {
                const id = action.payload.discussionId || action.payload;
                const disc = state.discussions.find(d => d._id === id);
                if (disc) disc.isUnread = false;
                const poolDisc = state.searchPool.find(d => d._id === id);
                if (poolDisc) poolDisc.isUnread = false;
            })

            // תגובות
            .addCase(fetchComments.pending, (state) => { state.loading = true; })
            .addCase(fetchComments.fulfilled, (state, action) => {
                state.comments = action.payload;
                state.loading = false;
            })
            .addCase(createComment.fulfilled, (state, action) => {
                state.comments.push(action.payload);
            })
            .addCase(likeComment.fulfilled, (state, action) => {
                const index = state.comments.findIndex(c => c._id === action.payload._id);
                if (index !== -1) state.comments[index] = action.payload;
                // שימי לב: לא נגענו ב-state.loading כאן, לכן לא יהיה עיגול מסתובב
            })
            .addCase(toggleCommentRelevance.fulfilled, (state, action) => {
                const index = state.comments.findIndex(c => c._id === action.payload._id);
                if (index !== -1) state.comments[index] = action.payload;
            })

            // ניהול
            .addCase(fetchReports.fulfilled, (state, action) => {
                state.reports = action.payload;
            })
            .addCase(resolveReport.fulfilled, (state, action) => {
                state.reports = state.reports.filter(r => r._id !== action.payload);
            })

            // טיפול בשגיאות - מוודא שהטעינה תמיד נפסקת
            .addMatcher(action => action.type.endsWith('/rejected'), (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { setActiveCategory } = forumSlice.actions;
export default forumSlice.reducer;