import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Root from "./pages/Root";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import RecipeEditPage from "./pages/RecipeEditPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import RecipeCreatePage from "./pages/RecipeCreatePage";

const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    children: [
      {
        index: true,
        element: <HomePage />
      },
      {
        path: '/recipes/search',
        element: <SearchPage />
      },
      {
        path: '/recipes/:id',
        element: <RecipeDetailPage />
      }, 
      {
        path: '/recipes/:id/edit',
        element: <RecipeEditPage />
      },
      {
        path: '/signIn',
        element: <SignInPage />
      },
      {
        path: '/signUp',
        element: <SignUpPage />
      }, 
      {
        path: '/recipes/create',
        element: <RecipeCreatePage />
      }
    ]
  }
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
