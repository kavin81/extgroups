import ExtGroupEdit from "./ExtGroupEdit.svelte";
import ExtGroupList from "./ExtGroupList.svelte";

type Route =
    | { page: "list" }
    | { page: "edit"; id: string }
    | { page: "create" };

class Router {
    current: Route = $state({ page: "list" });

    goTo(route: Route) {
        this.current = route;
    }

    page() {
        return this.current.page;
    }
}

export { ExtGroupEdit, ExtGroupList, Router };
