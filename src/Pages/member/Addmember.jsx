import React, { useState, useEffect, useRef } from "react";
import { X, Camera, Upload } from "lucide-react";
import api from "../../api/api";
import ConfirmActionModal from "../../Components/ConfirmActionModal";
// import AlertMessage from "../../Components/AlertMessage";
import Webcam from "react-webcam";

const Addmember = ({ member, onClose, onSuccess, onNotify }) => {
    const [formData, setFormData] = useState({
        name: member?.name || "",
        phone: member?.phone || "",
        email: member?.email || "",
        age: member?.age || "",
        gender: member?.gender || "",
        blood_group: member?.blood_group || "",
        location: member?.location || "",
        height: member?.height || "",
        weight: member?.weight || "",
        bmi: member?.bmi || "",
        goal: member?.goal || "",
        food_category: member?.food_category || "",
        join_date: member?.join_date || "",
        expiry_date: member?.expiry_date || "",
        plan: member?.plan?.id || "",
        branch: member?.branch?.id || "",
        paid_amount: member?.paid_amount ?? "",
        due_amount: member?.due_amount ?? 0,
        payment_method: "",
        photo: null,
    });

    const webcamRef = useRef(null);
    const user = JSON.parse(localStorage.getItem("adminUser") || "null");
    const [showCamera, setShowCamera] = useState(false);
    const [preview, setPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [plans, setPlans] = useState([]);
    const [branches, setBranches] = useState([]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);

    const [confirmConfig, setConfirmConfig] = useState({
        title: "",
        message: "",
        confirmText: "Confirm",
        type: "default",
    });

    // const [alertState, setAlertState] = useState({
    //     show: false,
    //     message: "",
    //     type: "success",
    // });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const res = await api.get("admin/api/plans/");
            setPlans(res.data);
        } catch (error) {
            console.error("Error fetching plans:", error);
        }
    };

    useEffect(() => {
        const selectedPlan = plans.find(
            (plan) => String(plan.id) === String(formData.plan)
        );

        const total = parseFloat(selectedPlan?.price) || 0;
        const paid = parseFloat(formData.paid_amount) || 0;

        setFormData((prev) => ({
            ...prev,
            due_amount: Math.max(total - paid, 0),
        }));
    }, [formData.plan, formData.paid_amount, plans]);

    useEffect(() => {

        const selectedPlan = plans.find(
            (plan) => String(plan.id) === String(formData.plan)
        );

        const total = member?.plan?.id
            ? Number(member.paid_amount ?? 0) +
            Number(member.due_amount ?? 0)
            : Number(selectedPlan?.price ?? 0);

        const paid = Number(formData.paid_amount || 0);

        const due = Math.max(
            Math.round((total - paid) * 100) / 100,
            0
        );

        setFormData((prev) => ({
            ...prev,
            due_amount: due,
        }));

    }, [formData.plan, formData.paid_amount, plans, member]);

    useEffect(() => {
        const height = parseFloat(formData.height);
        const weight = parseFloat(formData.weight);

        if (height > 0 && weight > 0) {
            const heightM = height / 100;
            const bmi = (weight / (heightM * heightM)).toFixed(2);

            setFormData((prev) => ({
                ...prev,
                bmi: bmi,
            }));
        }
    }, [formData.height, formData.weight]);


    const selectedPlan = plans.find(
        (plan) => String(plan.id) === String(formData.plan)
    );

    const planAmount = Number(selectedPlan?.price || 0);

    const paidAmount = Number(formData.paid_amount || 0);

    const previousPaidAmount = Number(
        member?.paid_amount || 0
    );

    const additionalPayment = member
        ? Math.max(paidAmount - previousPaidAmount, 0)
        : paidAmount;

    const requiresPaymentMethod = additionalPayment > 0;

    const openConfirmModal = () => {

        if (!formData.plan) {
            onNotify?.({
                show: true,
                message: "Please select a membership plan",
                type: "error",
            });
            return;
        }

        if (
            !Number.isFinite(paidAmount) ||
            paidAmount < 0
        ) {
            onNotify?.({
                show: true,
                message: "Enter a valid paid amount",
                type: "error",
            });
            return;
        }

        if (paidAmount > planAmount) {
            onNotify?.({
                show: true,
                message: "Paid amount cannot exceed plan price",
                type: "error",
            });
            return;
        }

        if (member && paidAmount < previousPaidAmount) {
            onNotify?.({
                show: true,
                message: "Paid amount cannot be less than the previously recorded amount",
                type: "error",
            });
            return;
        }

        if (
            requiresPaymentMethod &&
            !["cash", "upi", "card", "bank"].includes(
                formData.payment_method
            )
        ) {
            onNotify?.({
                show: true,
                message: "Please select a payment method",
                type: "error",
            });
            return;
        }

        setConfirmConfig({
            title: member ? "Update Member" : "Add Member",

            message: member
                ? `Are you sure you want to update ${formData.name || "this member"
                }?${additionalPayment > 0
                    ? ` An additional payment of ₹${additionalPayment} will be recorded.`
                    : ""
                }`
                : `Are you sure you want to add ${formData.name || "this member"
                }?${paidAmount > 0
                    ? ` A membership payment of ₹${paidAmount} will be recorded.`
                    : ""
                }`,

            confirmText: member ? "Update" : "Save",

            type: member ? "edit" : "create",
        });

        setConfirmOpen(true);
    };


    useEffect(() => {
        fetchBranches();
    }, []);

    const fetchBranches = async () => {
        try {
            const res = await api.get("admin/api/branches/");
            setBranches(res.data);
        } catch (error) {
            console.error("Error fetching branches:", error);
        }
    };




    const handleConfirmSubmit = async () => {
        try {
            setConfirmLoading(true);
            setErrors({});

            const payload = new FormData();

            Object.keys(formData).forEach((key) => {

                if (key === "photo") {

                    if (formData.photo instanceof File) {
                        payload.append("photo", formData.photo);
                    }

                } else if (key === "plan") {

                    payload.append(
                        "plan",
                        String(formData.plan || "")
                    );

                } else if (key === "branch") {

                    payload.append(
                        "branch",
                        String(formData.branch || "")
                    );

                } else if (key === "payment_method") {

                    if (requiresPaymentMethod) {
                        payload.append(
                            "payment_method",
                            formData.payment_method
                        );
                    }

                } else {

                    payload.append(
                        key,
                        formData[key] ?? ""
                    );

                }
            });

            if (member) {
                // Existing edit-member API flow remains unchanged.
                await api.post(
                    `admin/api/members/${member.id}/update/`,
                    payload
                );

                setConfirmOpen(false);

                if (onSuccess) {
                    await onSuccess();
                }

                onClose();

                onNotify?.({
                    show: true,
                    message: "Member updated successfully",
                    type: "success",
                });

                return;
            }

            // Create member and read the backend response.
            const response = await api.post(
                "admin/api/members/create/",
                payload
            );

            const {
                biometric_status,
                biometric_message,
                member_id,
            } = response.data;

            console.log("Created Member ID:", member_id);
            console.log("Biometric Status:", biometric_status);
            console.log("Biometric Message:", biometric_message);

            let notification;

            if (biometric_status === "registered") {
                notification = {
                    show: true,
                    message: `Member ${member_id} created successfully. ${biometric_message || "Registered in eBioServer."
                        }`,
                    type: "success",
                };
            } else if (biometric_status === "pending") {
                notification = {
                    show: true,
                    message: `Member ${member_id} created, but biometric registration is pending. ${biometric_message || ""
                        }`,
                    type: "warning",
                };
            } else {
                notification = {
                    show: true,
                    message: `Member ${member_id || ""} added successfully.`,
                    type: "success",
                };
            }

            // Close the confirmation modal.
            setConfirmOpen(false);

            // Close the form and show the notification immediately.
            onClose();
            onNotify?.(notification);

            // Refresh members and dashboard after displaying the notification.
            if (onSuccess) {
                try {
                    await onSuccess();
                } catch (refreshError) {
                    console.error("Member created, but refresh failed:", refreshError);
                }
            }

        } catch (error) {
            console.error(
                "Backend error:",
                error.response?.data || error
            );

            const backendError = error.response?.data;

            if (backendError?.error === "Mobile number already exists") {
                onNotify?.({
                    show: true,
                    message: "Mobile number already exists. Please use a different number.",
                    type: "error",
                });

                setConfirmOpen(false);
                return;
            }

            if (backendError?.error === "Email already exists") {
                onNotify?.({
                    show: true,
                    message: "Email already exists. Please use a different email.",
                    type: "error",
                });

                setConfirmOpen(false);
                return;
            }

            onNotify?.({
                show: true,
                message: backendError?.error || "Something went wrong",
                type: "error",
            });
        } finally {
            setConfirmLoading(false);
        }
    };




    const capture = async () => {

        const imageSrc = webcamRef.current.getScreenshot();

        setPreview(imageSrc);

        const blob = await (await fetch(imageSrc)).blob();

        const file = new File(
            [blob],
            "member.jpg",
            {
                type: "image/jpeg",
            }
        );

        setFormData(prev => ({
            ...prev,
            photo: file,
        }));

        setShowCamera(false);
    };

    return (
        <>
            <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                <div className="bg-white w-full max-w-4xl rounded-xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200">
                    {/* Header */}
                    <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                {member ? "Edit Member" : "Add New Member"}
                            </h2>
                            <div className="flex gap-2 items-center mt-0.5">
                                <p className="text-xs text-slate-500">
                                    Update existing member information
                                </p>
                            </div>
                        </div>

                        <button
                            className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"
                            onClick={onClose}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-6 overflow-y-auto">
                        <div className="flex flex-col lg:flex-row gap-8">

                            {/* Photo */}

                            <div className="flex flex-col items-center gap-3">
                                <div className="w-48 h-48 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden relative group">

                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                                            <Camera size={40} />
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-2 transition-opacity">

                                        <button
                                            type="button"
                                            onClick={() => setShowCamera(true)}
                                            className="bg-yellow-600 text-white text-[10px] font-bold px-4 py-2 rounded-full hover:bg-yellow-700 w-32 flex items-center justify-center gap-2"
                                        >
                                            <Camera size={14} />
                                            Webcam
                                        </button>

                                        <label className="cursor-pointer">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const file = e.target.files[0];

                                                    if (file) {
                                                        setFormData({
                                                            ...formData,
                                                            photo: file,
                                                        });

                                                        setPreview(URL.createObjectURL(file));
                                                    }
                                                }}
                                            />

                                            <div className="bg-white text-slate-900 text-[10px] font-bold px-4 py-2 rounded-full hover:bg-slate-100 w-32 flex items-center justify-center gap-2">
                                                <Upload size={14} />
                                                Upload
                                            </div>
                                        </label>

                                    </div>
                                </div>

                                {showCamera && (
                                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

                                        <div className="bg-white rounded-xl p-5 w-[500px]">

                                            <Webcam
                                                ref={webcamRef}
                                                audio={false}
                                                screenshotFormat="image/jpeg"
                                                className="rounded-lg w-full"
                                            />

                                            <div className="flex justify-end gap-3 mt-4">

                                                <button
                                                    onClick={() => setShowCamera(false)}
                                                    className="px-4 py-2 bg-gray-300 rounded"
                                                >
                                                    Cancel
                                                </button>

                                                <button
                                                    onClick={capture}
                                                    className="px-4 py-2 bg-yellow-600 text-white rounded"
                                                >
                                                    Capture
                                                </button>

                                            </div>

                                        </div>

                                    </div>
                                )}


                            </div>

                            {/* Form */}
                            <div className="flex-1 space-y-6">
                                {/* Personal Details */}
                                <section>
                                    <h3 className="text-xs font-bold text-yellow-600 uppercase tracking-widest mb-4 border-b border-yellow-50 pb-1">
                                        Personal Details
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                FULL NAME
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        name: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                PHONE
                                            </label>

                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        phone: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />

                                            {formData.phone.length > 0 &&
                                                formData.phone.length < 10 && (
                                                    <p className="text-yellow-500 text-sm mt-1">
                                                        Phone number must be 10 digits.
                                                    </p>
                                                )}
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                EMAIL
                                            </label>

                                            <input
                                                type="text"
                                                value={formData.email}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        email: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />

                                            {formData.email.length > 0 &&
                                                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                                                    <p className="text-yellow-500 text-sm mt-1">
                                                        Enter a valid email address.
                                                    </p>
                                                )}
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                LOCATION
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.location}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        location: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                AGE
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.age}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        age: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                GENDER
                                            </label>

                                            <select
                                                value={formData.gender}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        gender: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                BLOOD GROUP
                                            </label>

                                            <select
                                                value={formData.blood_group}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        blood_group: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            >
                                                <option value="">Select Blood Group</option>
                                                <option value="A+">A+</option>
                                                <option value="A-">A-</option>
                                                <option value="B+">B+</option>
                                                <option value="B-">B-</option>
                                                <option value="AB+">AB+</option>
                                                <option value="AB-">AB-</option>
                                                <option value="O+">O+</option>
                                                <option value="O-">O-</option>
                                            </select>
                                        </div>

                                        <div className="grid">
                                            <label className="text-xs font-medium text-slate-600 ">
                                                JOINING DATE
                                            </label>
                                            <input
                                                type="date"
                                                value={formData.join_date}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        join_date: e.target.value,
                                                    })
                                                }
                                                className="border border-slate-200 rounded-lg px-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                PLAN
                                            </label>
                                            <select
                                                value={formData.plan}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        plan: e.target.value,
                                                    })
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            >
                                                <option value="">Select Plan</option>
                                                {plans.map((plan) => (
                                                    <option key={plan.id} value={plan.id}>
                                                        {plan.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>



                                        {user?.role === "TENANT_ADMIN" && (
                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    BRANCH
                                                </label>
                                                <select
                                                    value={formData.branch}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            branch: e.target.value,
                                                        })
                                                    }
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                >
                                                    <option value="">Select Branch</option>
                                                    {branches.map((branch) => (
                                                        <option key={branch.id} value={branch.id}>
                                                            {branch.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}


                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                EXPIRY DATE
                                            </label>
                                            <input
                                                type="date"
                                                value={formData.expiry_date}
                                                readOnly
                                                className="w-full mt-1 px-3 py-2 font-bold text-sm border border-slate-200 rounded-lg bg-slate-100 "
                                            />
                                        </div>
                                    </div>
                                </section>
                                {/* Membership Payment */}
                                <section>
                                    <h3 className="text-xs font-bold text-yellow-600 uppercase tracking-widest mb-4 border-b border-yellow-50 pb-1">
                                        Membership Payment
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        {/* Plan Amount */}
                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                PLAN AMOUNT (₹)
                                            </label>

                                            <input
                                                type="number"
                                                value={planAmount}
                                                disabled
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-100 font-bold text-slate-700 cursor-not-allowed opacity-100"
                                            />
                                        </div>

                                        {/* Paid Amount */}
                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                PAID AMOUNT (₹)
                                            </label>

                                            <input
                                                type="number"
                                                min={member ? previousPaidAmount : 0}
                                                max={planAmount}
                                                step="0.01"
                                                value={formData.paid_amount}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        paid_amount: e.target.value,
                                                    }))
                                                }
                                                className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                            />
                                        </div>

                                        {/* Due Amount */}
                                        <div>
                                            <label className="text-xs font-medium text-slate-600">
                                                DUE AMOUNT (₹)
                                            </label>

                                            <input
                                                type="number"
                                                value={formData.due_amount}
                                                disabled
                                                className="w-full mt-1 px-3 py-2 text-sm border rounded-lg font-bold cursor-not-allowed opacity-100 bg-red-50 border-red-200 text-red-600"
                                            />
                                        </div>

                                        {/* Payment Method */}
                                        {requiresPaymentMethod && (
                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    PAYMENT METHOD
                                                </label>

                                                <select
                                                    value={formData.payment_method}
                                                    onChange={(e) =>
                                                        setFormData((prev) => ({
                                                            ...prev,
                                                            payment_method: e.target.value,
                                                        }))
                                                    }
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                >
                                                    <option value="">
                                                        Select Payment Method
                                                    </option>

                                                    <option value="cash">Cash</option>
                                                    <option value="upi">UPI</option>
                                                    <option value="card">Card</option>
                                                    <option value="bank">
                                                        Bank Transfer
                                                    </option>
                                                </select>
                                            </div>
                                        )}

                                        {/* Additional Payment */}
                                        {member && additionalPayment > 0 && (
                                            <div className="md:col-span-2 bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">

                                                <span className="text-sm font-medium text-green-700">
                                                    Additional Payment Received
                                                </span>

                                                <span className="text-sm font-bold text-green-700">
                                                    ₹{additionalPayment.toLocaleString("en-IN", {
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </span>

                                            </div>
                                        )}

                                    </div>
                                </section>
                                {/* Body Stats */}
                                <div>
                                    <section>
                                        <div className="grid grid-cols-3 gap-4">

                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    HEIGHT (CM)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.height}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            height: e.target.value,
                                                        })
                                                    }
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    WEIGHT (KG)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.weight}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            weight: e.target.value,
                                                        })
                                                    }
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    BMI
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.bmi || "—"}
                                                    readOnly
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-100 font-bold text-slate-700"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    Goals
                                                </label>

                                                <select
                                                    value={formData.goal}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            goal: e.target.value,
                                                        })
                                                    }
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                >
                                                    <option value="">Select Goal</option>
                                                    <option value="weight_loss">Weight Loss</option>
                                                    <option value="weight_gain">Weight Gain</option>
                                                    <option value="muscle_gain">Muscle Gain</option>
                                                    <option value="maintenance">Maintenance</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="text-xs font-medium text-slate-600">
                                                    Food Category
                                                </label>

                                                <select
                                                    value={formData.food_category}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            food_category: e.target.value,
                                                        })
                                                    }
                                                    className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                >
                                                    <option value="">Select Food Category</option>
                                                    <option value="vegetarian">Vegetarian</option>
                                                    <option value="non_vegetarian">Non-Vegetarian</option>
                                                    <option value="vegan">Vegan</option>
                                                </select>
                                            </div>

                                        </div>
                                    </section>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                        <button
                            className="px-4 py-2 border border-slate-300 rounded-lg"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={openConfirmModal}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"

                        >
                            {member ? "Update Member" : "Save"}
                        </button>
                    </div>
                </div>
            </div>

            {/* <AlertMessage
                show={alertState.show}
                message={alertState.message}
                type={alertState.type}
                onClose={() =>
                    setAlertState((prev) => ({
                        ...prev,
                        show: false,
                    }))
                }
            /> */}

            <ConfirmActionModal
                isOpen={confirmOpen}
                title={confirmConfig.title}
                message={confirmConfig.message}
                confirmText={confirmConfig.confirmText}
                type={confirmConfig.type}
                loading={confirmLoading}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleConfirmSubmit}
            />
        </>
    );
};

export default Addmember;