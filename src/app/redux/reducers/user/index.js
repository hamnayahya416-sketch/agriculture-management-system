import { USER_REQUEST } from "../../utilities.js";

/* The user slice is a read-only mirror of the AuthContext session
   (AuthContext is the source of truth — it persists to agricore_users /
   agricore_session and dispatches these *_SUCCESS actions so legacy
   selectors like selectCurrentRole / selectCanModify keep working). */
const initialState = {
  user: null, // { fullName, email, role } | null
  users: [], // public user list (never contains password hashes)
};

export default function userReducer(state = initialState, action) {
  switch (action.type) {
    case USER_REQUEST.LOGIN_SUCCESS:
    case USER_REQUEST.GET_USER_SUCCESS:
      return { ...state, user: action.payload || null };

    case USER_REQUEST.GET_ALL_USERS_SUCCESS:
      return { ...state, users: Array.isArray(action.payload) ? action.payload : [] };

    case USER_REQUEST.LOGOUT_SUCCESS:
      return { ...state, user: null };

    default:
      return state;
  }
}
