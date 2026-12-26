import { prisma } from "../config/prisma.js";

const BILLING_CYCLES = ["MONTHLY", "YEARLY", "ONE_TIME"];
const PLAN_STATUSES = ["ACTIVE", "INACTIVE"];

const serializePlan = (plan) => ({
  ...plan,
  price: Number(plan.price),
});

const validatePlan = (body) => {
  const {
    name,
    description,
    price,
    billingCycle,
    userLimit,
    storageLimitGb,
    features,
    status,
  } = body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100
  ) {
    return "Plan name is required and must be under 100 characters.";
  }

  if (
    description !== undefined &&
    description !== null &&
    (typeof description !== "string" || description.length > 500)
  ) {
    return "Description must be under 500 characters.";
  }

  if (
    price === undefined ||
    price === null ||
    price === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    Number(price) > 99999999.99
  ) {
    return "Please enter a valid non-negative price.";
  }

  if (!BILLING_CYCLES.includes(billingCycle)) {
    return "Please select a valid billing cycle.";
  }

  if (
    !Number.isInteger(Number(userLimit)) ||
    Number(userLimit) < 1 ||
    Number(userLimit) > 1000000
  ) {
    return "User limit must be a positive whole number.";
  }

  if (
    !Number.isInteger(Number(storageLimitGb)) ||
    Number(storageLimitGb) < 1 ||
    Number(storageLimitGb) > 1000000
  ) {
    return "Storage limit must be a positive whole number.";
  }

  if (
    !Array.isArray(features) ||
    features.some(
      (feature) =>
        typeof feature !== "string" ||
        !feature.trim() ||
        feature.trim().length > 200
    ) ||
    features.length > 50
  ) {
    return "Features must be a list of up to 50 non-empty text values.";
  }

  if (
    status !== undefined &&
    !PLAN_STATUSES.includes(status)
  ) {
    return "Please select a valid plan status.";
  }

  return null;
};

const getPlanData = (body) => ({
  name: body.name.trim(),
  description: body.description?.trim() || null,
  price: Number(body.price),
  billingCycle: body.billingCycle,
  userLimit: Number(body.userLimit),
  storageLimitGb: Number(body.storageLimitGb),
  features: body.features.map((feature) => feature.trim()),
  status: body.status || "ACTIVE",
});

// GET ALL PLANS
export const getPlans = async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();

    const plans = await prisma.plan.findMany({
      where: search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                },
              },
              {
                description: {
                  contains: search,
                },
              },
            ],
          }
        : undefined,
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      plans: plans.map(serializePlan),
    });
  } catch (error) {
    console.error("Get plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load plans.",
    });
  }
};

// CREATE PLAN
export const createPlan = async (req, res) => {
  try {
    const validationError = validatePlan(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const data = getPlanData(req.body);

    const existingPlan = await prisma.plan.findUnique({
      where: {
        name: data.name,
      },
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "A plan with this name already exists.",
      });
    }

    const plan = await prisma.plan.create({
      data,
    });

    return res.status(201).json({
      success: true,
      message: "Plan created successfully.",
      plan: serializePlan(plan),
    });
  } catch (error) {
    console.error("Create plan error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A plan with this name already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create plan.",
    });
  }
};

// UPDATE PLAN
export const updatePlan = async (req, res) => {
  try {
    const validationError = validatePlan(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const existingPlan = await prisma.plan.findUnique({
      where: {
        id: req.params.id,
      },
    });

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    const data = getPlanData(req.body);

    const duplicatePlan = await prisma.plan.findFirst({
      where: {
        name: data.name,
        NOT: {
          id: req.params.id,
        },
      },
    });

    if (duplicatePlan) {
      return res.status(409).json({
        success: false,
        message: "Another plan already uses this name.",
      });
    }

    const updatedPlan = await prisma.plan.update({
      where: {
        id: req.params.id,
      },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Plan updated successfully.",
      plan: serializePlan(updatedPlan),
    });
  } catch (error) {
    console.error("Update plan error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Another plan already uses this name.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update plan.",
    });
  }
};

// DELETE PLAN
export const deletePlan = async (req, res) => {
  try {
    const existingPlan = await prisma.plan.findUnique({
      where: {
        id: req.params.id,
      },
    });

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    await prisma.plan.delete({
      where: {
        id: req.params.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Plan deleted successfully.",
    });
  } catch (error) {
    console.error("Delete plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete plan.",
    });
  }
};