import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

// פונקציה לבדיקת הטוקן מול השרת (זה מה שהיה חסר!)
export const loadUser = createAsyncThunk(
  "auth/loadUser",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/auth/me");
      return response.data;
    } catch (error) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      return thunkAPI.rejectWithValue("Session expired");
    }
  },
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (userData, thunkAPI) => {
    try {
      const response = await api.post("/auth/login", userData);
      sessionStorage.setItem("token", response.data.token);
      sessionStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.msg || "שגיאת שרת");
    }
  },
);
export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, thunkAPI) => {
    try {
      const response = await api.post("/auth/register", userData);
      sessionStorage.setItem("token", response.data.token);
      sessionStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.msg || "שגיאה בהרשמה",
      );
    }
  },
);
export const fetchMembers = createAsyncThunk(
  "auth/fetchMembers",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/auth/members");
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.msg || "שגיאה");
    }
  },
);
export const updateProfile = createAsyncThunk('auth/updateProfile', async (formData, thunkAPI) => {
    try {
        const response = await api.put('/auth/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        sessionStorage.setItem('user', JSON.stringify(response.data));
        return response.data;
    } catch (error) { return thunkAPI.rejectWithValue(error.response.data.msg); }
});


const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: JSON.parse(sessionStorage.getItem("user")) || null,
    token: sessionStorage.getItem("token") || null,
    loading: false,
    members: [],
    error: null,
  },
  reducers: {
    logout: (state) => {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      state.user = null;
      state.token = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // טיפול בטעינת משתמש קיים
      .addCase(loadUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(loadUser.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.loading = false;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(fetchMembers.fulfilled, (state, action) => {
        state.members = action.payload;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
    state.user = action.payload;
    state.loading = false;
});
      
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
