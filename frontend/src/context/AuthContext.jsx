import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  loginUser,
  registerUser,
} from '../services/authService';

const AuthContext = createContext();

const CURRENT_USER_STORAGE_KEY =
  'foodieHubCurrentUser';

export function AuthProvider({
  children,
}) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser =
        localStorage.getItem(
          CURRENT_USER_STORAGE_KEY
        );

      return savedUser
        ? JSON.parse(savedUser)
        : null;
    } catch (error) {
      console.error(
        'Could not read saved user:',
        error
      );

      localStorage.removeItem(
        CURRENT_USER_STORAGE_KEY
      );

      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(
        CURRENT_USER_STORAGE_KEY,
        JSON.stringify(user)
      );
    } else {
      localStorage.removeItem(
        CURRENT_USER_STORAGE_KEY
      );
    }
  }, [user]);

  async function register(
    name,
    email,
    password,
    phone
  ) {
    const cleanedName =
      name.trim();

    const cleanedEmail = email
      .trim()
      .toLowerCase();

    const cleanedPhone =
      phone.trim();

    try {
      const result =
        await registerUser(
          cleanedName,
          cleanedEmail,
          cleanedPhone,
          password
        );

      if (!result.success) {
        return {
          success: false,
          message: result.message,
        };
      }

      return {
        success: true,
        message: result.message,
      };
    } catch (error) {
      console.error(
        'Registration error:',
        error
      );

      return {
        success: false,
        message:
          'Could not connect to the server.',
      };
    }
  }

  async function login(
    email,
    password
  ) {
    const cleanedEmail = email
      .trim()
      .toLowerCase();

    try {
      const result =
        await loginUser(
          cleanedEmail,
          password
        );

      if (!result.success) {
        return {
          success: false,
          message: result.message,
        };
      }

      setUser(result.user);

      return {
        success: true,
        user: result.user,
        message: result.message,
      };
    } catch (error) {
      console.error(
        'Login error:',
        error
      );

      return {
        success: false,
        message:
          'Could not connect to the server.',
      };
    }
  }

  function updateCurrentUser(
    updatedUser
  ) {
    if (!updatedUser) {
      return;
    }

    setUser((currentUser) => ({
      ...currentUser,
      ...updatedUser,
      id: Number(
        updatedUser.id ??
          currentUser?.id
      ),
    }));
  }

  function logout() {
    setUser(null);
  }

  const isLoggedIn =
    Boolean(user);

  const contextValue = {
    user,
    isLoggedIn,
    register,
    login,
    logout,
    updateCurrentUser,
  };

  return (
    <AuthContext.Provider
      value={contextValue}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider.'
    );
  }

  return context;
}