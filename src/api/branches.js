import api from "./api";

// GET BRANCHES
export const getBranches = () => {
    return api.get("admin/api/branches/");
};

// CREATE BRANCH + BRANCH ADMIN CREDENTIALS
export const createBranch = (data) => {
    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("location", data.location || "");
    formData.append("manager_name", data.manager_name || "");
    formData.append("phone", data.phone);
    formData.append("capacity", data.capacity);

    // Branch Active / Inactive Status
    formData.append(
        "is_active",
        String(data.is_active ?? true)
    );

    // Branch Admin credentials
    formData.append(
        "admin_username",
        data.admin_username?.trim() || ""
    );

    formData.append(
        "admin_password",
        data.admin_password || ""
    );

    return api.post(
        "admin/api/branches/create/",
        formData
    );
};

// UPDATE BRANCH
export const updateBranch = (id, data) => {
    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("location", data.location || "");
    formData.append("manager_name", data.manager_name || "");
    formData.append("phone", data.phone);
    formData.append("capacity", data.capacity);

    // Branch Active / Inactive Status
    if (data.is_active !== undefined) {
        formData.append(
            "is_active",
            String(data.is_active)
        );
    }

    return api.put(
        `admin/api/branches/${id}/update/`,
        formData
    );
};

// DELETE BRANCH
export const deleteBranch = (id) => {
    return api.delete(
        `admin/api/branches/${id}/delete/`
    );
};