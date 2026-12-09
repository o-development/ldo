import {
  createWebHistory,
  createRouter,
  // createWebHashHistory,
} from "vue-router";
import SolidAuth from "./UseSolidAuth.vue";
import MatchSubject from "./UseMatchSubject.vue";
import LandingPage from "./LandingPage.vue";
import UseResource from "./UseResource.vue";
import UseLinkQuery from "./UseLinkQuery.vue";
import UseChangeDataset from "./UseChangeDataset.vue";
import UseChangeSubject from "./UseChangeSubject.vue";
import UseRootContainerFor from "./UseRootContainerFor.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: LandingPage },
    { path: "/use-solid-auth", component: SolidAuth },
    { path: "/use-match-subject", component: MatchSubject },
    { path: "/use-resource", component: UseResource },
    { path: "/use-root-container-for", component: UseRootContainerFor },
    { path: "/use-link-query", component: UseLinkQuery },
    { path: "/use-change-dataset", component: UseChangeDataset },
    { path: "/use-change-subject", component: UseChangeSubject },
  ],
});
