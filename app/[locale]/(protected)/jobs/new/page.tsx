"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "@/components/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import {
  ChevronLeft,
  Briefcase,
  Layers,
  FileText,
  FileSearch,
  Save,
  CheckCircle,
  X,
  Upload,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Eye,
  Info,
  Calendar,
  DollarSign,
  User,
  Plus,
  Trash2,
  Minimize2,
  Maximize2,
  Cloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// Zod Validation Schema matching all manual form fields
const formSchema = zod.object({
  // Business Info
  businessUnit: zod.string().min(1, "Business Unit is required"),
  jobCode: zod.string().min(2, "Job Code is required"),
  facility: zod.string().optional(),
  jobTitle: zod.string().min(3, "Job Title must be at least 3 characters"),
  clientBillRate: zod.string().min(1, "Client Bill Rate is required"),
  payRate: zod.string().min(1, "Pay Rate is required"),
  startDate: zod.string().min(1, "Start Date is required"),
  endDate: zod.string().optional(),
  respondBy: zod.string().optional(),
  country: zod.string().min(1, "Country is required"),
  states: zod.string().min(1, "State is required"),
  remoteJob: zod.enum(["Yes", "No", "Hybrid"]),
  hoursPerWeek: zod.number().min(1).max(168).default(40),
  jobStatus: zod.string().default("Active"),
  client: zod.string().min(1, "Client is required"),
  clientJobId: zod.string().optional(),
  priority: zod.enum(["High", "Medium", "Low"]).default("Medium"),
  additionalDetails: zod.string().optional(),
  ceipalRefNum: zod.string().optional(),
  duration: zod.string().optional(),
  workAuthorization: zod.string().min(1, "Work Authorization is required"),
  applicationForm: zod.string().optional(),
  placementFeePercent: zod.number().min(0).max(100).optional(),
  address: zod.string().optional(),
  projectType: zod.string().optional(),
  jobCategory: zod.string().optional(),
  locationAutocomplete: zod.string().optional(),
  employmentTestTemplate: zod.string().optional(),
  turnaroundTime: zod.string().optional(),
  taxTerms: zod.string().min(1, "Tax Terms are required"),
  domain: zod.string().optional(),
  noticePeriod: zod.string().optional(),
  employmentLevel: zod.string().optional(),
  clientManager: zod.string().optional(),
  recruitmentManager: zod.string().optional(),
  primaryRecruiter: zod.string().optional(),
  assignedTo: zod.string().optional(),

  // Skills Section
  industry: zod.string().optional(),
  degree: zod.string().optional(),
  expMin: zod.number().min(0).default(0),
  expMax: zod.number().min(0).default(10),
  languages: zod.string().optional(),
  evaluationTemplate: zod.string().optional(),

  // Org Info
  numPositions: zod.number().min(1).default(1),
  maxSubmissions: zod.number().min(1).default(10),
  department: zod.string().optional(),
  salesManager: zod.string().optional(),
  secondarySalesManager: zod.string().optional(),
  accountManager: zod.string().optional(),
  additionalNotifications: zod.string().optional(),

  // Job Description
  jobDescription: zod.string().min(10, "Job Description must be at least 10 characters"),

  // Portal Settings
  postToPortal: zod.boolean().default(true),
  displayContactOnPortal: zod.boolean().default(false),
});

type FormValues = zod.infer<typeof formSchema>;

export default function NewJobPostingPage() {
  const router = useRouter();

  // Workflow active screen state: 'landing' | 'manual' | 'parse'
  const [activeWorkflow, setActiveWorkflow] = useState<"landing" | "manual" | "parse">("landing");

  // Collapse/Expand state for each form section
  const [collapsedSections, setCollapsedSections] = useState({
    businessInfo: false,
    skills: false,
    orgInfo: false,
    jobDescription: false,
    portalSettings: false,
    documents: false,
  });

  // Parser text input
  const [parseText, setParseText] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  // Skill tags state
  const [primarySkills, setPrimarySkills] = useState<string[]>(["Java", "Spring Boot", "React"]);
  const [newPrimarySkill, setNewPrimarySkill] = useState("");
  const [secondarySkills, setSecondarySkills] = useState<string[]>(["Docker", "AWS", "Git"]);
  const [newSecondarySkill, setNewSecondarySkill] = useState("");

  // Documents file state
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string }[]>([]);

  // WYSIWYG Editor custom HTML state / source mode state
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [respondByType, setRespondByType] = useState("Open Until Filled");

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessUnit: "enfycon Inc",
      jobCode: "JPC-" + Math.floor(1000 + Math.random() * 9000),
      country: "United States",
      states: "Texas",
      remoteJob: "Hybrid",
      hoursPerWeek: 40,
      jobStatus: "Active",
      priority: "Medium",
      workAuthorization: "US Citizen / Green Card",
      taxTerms: "C2C",
      expMin: 3,
      expMax: 8,
      numPositions: 1,
      maxSubmissions: 5,
      postToPortal: true,
      displayContactOnPortal: false,
      jobDescription: "",
    },
  });

  // Autocomplete auto-save simulation
  useEffect(() => {
    const timer = setInterval(() => {
      if (isDirty && activeWorkflow === "manual") {
        toast.info("Draft auto-saved successfully", {
          description: "All current form edits have been saved to local draft.",
          duration: 2000,
        });
      }
    }, 45000);
    return () => clearInterval(timer);
  }, [isDirty, activeWorkflow]);

  // Skill tags handlers
  const addPrimarySkill = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newPrimarySkill.trim()) {
      e.preventDefault();
      if (!primarySkills.includes(newPrimarySkill.trim())) {
        setPrimarySkills([...primarySkills, newPrimarySkill.trim()]);
      }
      setNewPrimarySkill("");
    }
  };

  const removePrimarySkill = (tag: string) => {
    setPrimarySkills(primarySkills.filter((t) => t !== tag));
  };

  const addSecondarySkill = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newSecondarySkill.trim()) {
      e.preventDefault();
      if (!secondarySkills.includes(newSecondarySkill.trim())) {
        setSecondarySkills([...secondarySkills, newSecondarySkill.trim()]);
      }
      setNewSecondarySkill("");
    }
  };

  const removeSecondarySkill = (tag: string) => {
    setSecondarySkills(secondarySkills.filter((t) => t !== tag));
  };

  // Document Upload Sim
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map((f) => ({
        name: f.name,
        size: (f.size / 1024).toFixed(1) + " KB",
      }));
      setUploadedFiles((prev) => [...prev, ...filesArray]);
      toast.success("Document uploaded successfully");
    }
  };

  // Parser simulated extraction
  const handleStartParsing = () => {
    if (!parseText.trim()) {
      toast.error("Please paste or type a job description first.");
      return;
    }
    setIsParsing(true);
    setTimeout(() => {
      // Pre-populate fields based on text analysis simulation
      setValue("jobTitle", "Senior Java Engineer (Cloud Platforms)");
      setValue("clientBillRate", "USD - $95/hr");
      setValue("payRate", "USD - $75/hr");
      setValue("workAuthorization", "US Citizen / GC / H1B");
      setValue("expMin", 5);
      setValue("expMax", 10);
      setPrimarySkills(["Java 17", "Spring Boot", "Microservices", "Kafka"]);
      setSecondarySkills(["Docker", "Kubernetes", "AWS EKS", "CI/CD"]);
      setValue(
        "jobDescription",
        `<h3>Senior Java Engineer (Cloud Platforms)</h3><p>We are looking for a Senior Java Developer with strong experience in building cloud-native microservices, containerized deployment, and highly scalable back-end services.</p><p><strong>Requirements:</strong></p><ul><li>5+ years of Java backend experience</li><li>Deep knowledge of Spring Boot & Kafka</li><li>Familiarity with AWS EKS and Docker</li></ul>`
      );
      setIsParsing(false);
      setActiveWorkflow("manual");
      toast.success("AI extraction completed! Review pre-filled form fields below.");
    }, 2000);
  };

  // Form submit handler
  const onSubmit = (data: FormValues) => {
    toast.success("Job posting created successfully!", {
      description: `Job Code: ${data.jobCode} - ${data.jobTitle}`,
    });
    router.push("/jobs");
  };

  // Section Header component for clean toggling
  const SectionHeader = ({
    title,
    sectionKey,
  }: {
    title: string;
    sectionKey: keyof typeof collapsedSections;
  }) => {
    const isCollapsed = collapsedSections[sectionKey];
    return (
      <div
        onClick={() =>
          setCollapsedSections({
            ...collapsedSections,
            [sectionKey]: !isCollapsed,
          })
        }
        className="flex items-center justify-between bg-default-100/80 px-4 py-2 cursor-pointer select-none hover:bg-default-200/50 border-y first:border-t-0"
      >
        <span className="text-xs font-bold text-default-800 uppercase tracking-wider">
          {title}
        </span>
        {isCollapsed ? (
          <ChevronDown className="h-4 w-4 text-default-600" />
        ) : (
          <ChevronUp className="h-4 w-4 text-default-600" />
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-default-50/50">
      {/* -------------------- 1. LANDING WORKFLOW -------------------- */}
      {activeWorkflow === "landing" && (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="text-center max-w-xl space-y-2 mb-8">
            <h1 className="text-xl font-extrabold text-default-900 tracking-tight">
              Create New Job Requirement
            </h1>
            <p className="text-xs text-default-500 font-medium">
              Select a requirement sourcing method below to begin the job posting workflow.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-4 max-w-4xl w-full">
            {/* Card 1: Manual */}
            <div
              onClick={() => setActiveWorkflow("manual")}
              className="flex flex-col items-center text-center p-6 bg-background border border-default-200 rounded cursor-pointer shadow-sm hover:shadow-md hover:border-primary/50 group transition-all"
            >
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="text-xs font-bold text-default-800 uppercase tracking-wider mt-4">
                Manual Creation
              </h3>
              <p className="text-[11px] text-default-500 mt-2 font-medium">
                Manually input client, business info, and recruiter mappings.
              </p>
            </div>

            {/* Card 2: Requisition */}
            <div
              onClick={() => {
                toast.success("Loading requisitions lists...");
                setActiveWorkflow("manual");
              }}
              className="flex flex-col items-center text-center p-6 bg-background border border-default-200 rounded cursor-pointer shadow-sm hover:shadow-md hover:border-primary/50 group transition-all"
            >
              <div className="p-3 bg-green-50 text-green-600 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-xs font-bold text-default-800 uppercase tracking-wider mt-4">
                From Requisition
              </h3>
              <p className="text-[11px] text-default-500 mt-2 font-medium">
                Load client-approved requirements from VMS or internal intakes.
              </p>
            </div>

            {/* Card 3: Job Template */}
            <div
              onClick={() => {
                toast.success("Opening template catalog...");
                setActiveWorkflow("manual");
              }}
              className="flex flex-col items-center text-center p-6 bg-background border border-default-200 rounded cursor-pointer shadow-sm hover:shadow-md hover:border-primary/50 group transition-all"
            >
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-xs font-bold text-default-800 uppercase tracking-wider mt-4">
                Job Template
              </h3>
              <p className="text-[11px] text-default-500 mt-2 font-medium">
                Select from library of pre-configured developer/manager descriptions.
              </p>
            </div>

            {/* Card 4: Parse Description */}
            <div
              onClick={() => setActiveWorkflow("parse")}
              className="flex flex-col items-center text-center p-6 bg-background border border-default-200 rounded cursor-pointer shadow-sm hover:shadow-md hover:border-primary/50 group transition-all"
            >
              <div className="p-3 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                <FileSearch className="h-6 w-6" />
              </div>
              <h3 className="text-xs font-bold text-default-800 uppercase tracking-wider mt-4">
                Parse Job Details
              </h3>
              <p className="text-[11px] text-default-500 mt-2 font-medium">
                Paste job text to automatically extract title, skills, and rates.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- 2. PARSE JOB DETAILS WORKFLOW -------------------- */}
      {activeWorkflow === "parse" && (
        <div className="flex-1 flex flex-col min-h-0 bg-background">
          {/* Header Panel */}
          <div className="p-3 border-b flex items-center justify-between bg-default-50/50">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveWorkflow("landing")}
                className="p-1 hover:bg-default-200 rounded-full transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="text-sm font-bold text-default-800">
                Parse Job Details
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveWorkflow("landing")}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleStartParsing}
                disabled={isParsing}
                className="bg-primary text-white flex items-center gap-1.5"
              >
                {isParsing ? (
                  <>
                    <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Extracting...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" /> Start Parsing
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Form area */}
          <div className="flex-1 p-6 max-w-4xl mx-auto w-full flex flex-col space-y-4">
            <div>
              <label className="text-xs font-bold text-default-700 uppercase tracking-wider">
                Paste Job Description
              </label>
              <p className="text-[11px] text-default-500 mt-0.5">
                Copy and paste the raw email requirement, client specifications, or portal text.
              </p>
            </div>
            <textarea
              value={parseText}
              onChange={(e) => setParseText(e.target.value)}
              placeholder="e.g. We require a Java Full Stack Developer for an initial 12-month C2C project with our client in Plano, TX. Rate: $95/hr C2C. Required skills: Java 17, Spring Boot, Microservices, and basic AWS container services..."
              className="flex-1 w-full bg-default-50 border rounded p-4 text-xs text-default-800 outline-none focus:border-primary font-mono resize-none leading-relaxed"
            />
          </div>
        </div>
      )}

      {/* -------------------- 3. MANUAL JOB CREATION FORM -------------------- */}
      {activeWorkflow === "manual" && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 flex flex-col min-h-0 bg-default-50/20"
        >
          {/* Top Sticky Action Bar */}
          <div className="p-3 border-b flex items-center justify-between bg-default-50/50 sticky top-0 z-20 backdrop-blur-sm shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveWorkflow("landing")}
                className="p-1 hover:bg-default-200 rounded-full transition-colors text-default-600"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <div>
                <h2 className="text-sm font-bold text-default-800">
                  New Job Requirement Form
                </h2>
                <p className="text-[10px] text-default-500 font-semibold mt-0.5">
                  enfycon US IT Recruitment Workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  toast.success("Draft saved successfully to local catalog");
                  router.push("/jobs");
                }}
                className="h-8.5 font-bold text-default-700 hover:bg-default-200"
              >
                Save as Draft
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push("/jobs")}
                className="h-8.5 font-bold text-default-700 border-default-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8.5 font-bold bg-primary text-white shadow hover:bg-primary/95"
              >
                Save Posting
              </Button>
            </div>
          </div>

          {/* Form Scrollable Body */}
          <div className="flex-1 overflow-y-auto pb-12">
            <div className="w-full p-4 space-y-4">
              {/* Validation errors summary badge */}
              {Object.keys(errors).length > 0 && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded text-destructive flex items-center gap-2 text-xs font-semibold">
                  <X className="h-4 w-4 shrink-0" />
                  <span>
                    Form validation failed. Please check the {Object.keys(errors).length} highlighted fields below before submitting.
                  </span>
                </div>
              )}

              {/* -------------------- BUSINESS INFORMATION -------------------- */}
              <div className="bg-card border rounded shadow-sm overflow-hidden">
                <SectionHeader title="Business Information" sectionKey="businessInfo" />
                {!collapsedSections.businessInfo && (
                  <div className="p-4 grid grid-cols-4 gap-4 text-xs">
                    {/* BU */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Business Unit *</label>
                      <select
                        {...register("businessUnit")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="enfycon Inc">enfycon Inc</option>
                        <option value="US Staffing">US Staffing</option>
                        <option value="RPO Division">RPO Division</option>
                      </select>
                      {errors.businessUnit && (
                        <p className="text-[10px] text-destructive font-bold">{errors.businessUnit.message}</p>
                      )}
                    </div>

                    {/* Job Code */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Job Code *</label>
                      <input
                        type="text"
                        {...register("jobCode")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs font-semibold"
                      />
                      {errors.jobCode && (
                        <p className="text-[10px] text-destructive font-bold">{errors.jobCode.message}</p>
                      )}
                    </div>

                    {/* Facility */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Facility</label>
                      <input
                        type="text"
                        {...register("facility")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                        placeholder="e.g. HQ Office"
                      />
                    </div>

                    {/* Job Title */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Job Title *</label>
                      <input
                        type="text"
                        {...register("jobTitle")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                        placeholder="e.g. Senior Java Developer"
                      />
                      {errors.jobTitle && (
                        <p className="text-[10px] text-destructive font-bold">{errors.jobTitle.message}</p>
                      )}
                    </div>

                    {/* Bill Rate */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <label className="font-semibold text-default-700">Client Bill Rate / Salary *</label>
                        <span className="h-3.5 w-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[9px] font-bold cursor-pointer hover:bg-blue-600" title="Bill rate information">?</span>
                      </div>
                      <div className="flex gap-1 items-center">
                        <select className="w-14 bg-background border rounded px-1 py-1.5 outline-none focus:border-primary text-xs shrink-0">
                          <option value="USD">USD</option>
                          <option value="CAD">CAD</option>
                          <option value="GBP">GBP</option>
                          <option value="INR">INR</option>
                        </select>
                        <input
                          type="text"
                          {...register("clientBillRate")}
                          className="flex-1 min-w-0 bg-background border rounded px-1.5 py-1.5 outline-none focus:border-primary text-xs"
                          placeholder="Rate"
                        />
                        <select className="w-16 bg-background border rounded px-0.5 py-1.5 outline-none focus:border-primary text-xs shrink-0">
                          <option value="Select">Select</option>
                          <option value="Hour">Hour</option>
                          <option value="Day">Day</option>
                          <option value="Week">Week</option>
                          <option value="Month">Month</option>
                          <option value="Year">Year</option>
                        </select>
                        <select className="w-16 bg-background border rounded px-0.5 py-1.5 outline-none focus:border-primary text-xs shrink-0">
                          <option value="Select">Select</option>
                          <option value="C2C">C2C</option>
                          <option value="W2">W2</option>
                          <option value="1099">1099</option>
                        </select>
                      </div>
                      {errors.clientBillRate && (
                        <p className="text-[10px] text-destructive font-bold">{errors.clientBillRate.message}</p>
                      )}
                    </div>

                    {/* Pay Rate */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <label className="font-semibold text-default-700">Pay Rate / Salary *</label>
                        <span className="h-3.5 w-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[9px] font-bold cursor-pointer hover:bg-blue-600" title="Pay rate information">?</span>
                      </div>
                      <div className="bg-default-50 border rounded p-1.5 space-y-1.5">
                        <div className="flex gap-1 items-center">
                          <select className="w-14 bg-background border rounded px-1 py-1 outline-none focus:border-primary text-xs shrink-0">
                            <option value="USD">USD</option>
                            <option value="CAD">CAD</option>
                            <option value="GBP">GBP</option>
                            <option value="INR">INR</option>
                          </select>
                          <input
                            type="text"
                            {...register("payRate")}
                            className="flex-1 min-w-0 bg-background border rounded px-1.5 py-1 outline-none focus:border-primary text-xs placeholder:text-default-400"
                            placeholder="Min"
                          />
                          <input
                            type="text"
                            className="flex-1 min-w-0 bg-background border rounded px-1.5 py-1 outline-none focus:border-primary text-xs placeholder:text-default-400"
                            placeholder="Max"
                          />
                          <button type="button" className="h-7 w-7 border border-default-300 rounded flex items-center justify-center hover:bg-default-200 text-default-600 bg-background text-xs font-bold font-mono select-none" title="Add rate">+</button>
                        </div>
                        <div className="flex gap-1">
                          <select className="flex-1 min-w-0 bg-background border rounded px-1.5 py-1 outline-none focus:border-primary text-xs">
                            <option value="Select">Select</option>
                            <option value="Hour">Hour</option>
                            <option value="Day">Day</option>
                            <option value="Week">Week</option>
                            <option value="Month">Month</option>
                            <option value="Year">Year</option>
                          </select>
                          <select className="flex-1 min-w-0 bg-background border rounded px-1.5 py-1 outline-none focus:border-primary text-xs">
                            <option value="Select">Select</option>
                            <option value="C2C">C2C</option>
                            <option value="W2">W2</option>
                            <option value="1099">1099</option>
                          </select>
                        </div>
                      </div>
                      {errors.payRate && (
                        <p className="text-[10px] text-destructive font-bold">{errors.payRate.message}</p>
                      )}
                    </div>

                    {/* Job Start Date */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Job Start Date *</label>
                      <input
                        type="date"
                        {...register("startDate")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      />
                      {errors.startDate && (
                        <p className="text-[10px] text-destructive font-bold">{errors.startDate.message}</p>
                      )}
                    </div>

                    {/* Job End Date */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Job End Date</label>
                      <input
                        type="date"
                        {...register("endDate")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      />
                    </div>

                    {/* Respond By */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <label className="font-semibold text-default-700">Respond By *</label>
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={respondByType}
                          onChange={(e) => setRespondByType(e.target.value)}
                          className={cn("bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs flex-1", {
                            "w-full": respondByType !== "Date Option",
                            "w-1/2": respondByType === "Date Option"
                          })}
                        >
                          <option value="Select">Select</option>
                          <option value="Date Option">Date Option</option>
                          <option value="Open Until Filled">Open Until Filled</option>
                        </select>
                        {respondByType === "Date Option" && (
                          <input
                            type="date"
                            {...register("respondBy")}
                            className="w-1/2 bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                          />
                        )}
                      </div>
                      {respondByType === "Date Option" && (
                        <div className="mt-1.5 flex items-center gap-1">
                          <span className="text-[10px] text-default-500 font-semibold">Respond by Reminder</span>
                          <span className="h-3 w-3 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px] font-bold cursor-pointer" title="Reminder details">?</span>
                          <button
                            type="button"
                            onClick={() => toast.success("Reminder configured successfully")}
                            className="text-[10px] text-primary hover:underline font-bold ml-1.5 border border-primary/20 rounded px-1.5 py-0.5 bg-primary/5 flex items-center gap-0.5"
                          >
                            Add Reminder
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Country */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Country *</label>
                      <select
                        {...register("country")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="United States">United States</option>
                        <option value="Canada">Canada</option>
                        <option value="United Kingdom">United Kingdom</option>
                      </select>
                    </div>

                    {/* States */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">States *</label>
                      <select
                        {...register("states")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="Texas">Texas</option>
                        <option value="California">California</option>
                        <option value="New York">New York</option>
                        <option value="New Jersey">New Jersey</option>
                        <option value="Georgia">Georgia</option>
                      </select>
                    </div>

                    {/* Remote Job */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Remote Job</label>
                      <select
                        {...register("remoteJob")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>

                    {/* Required Hours/Week */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Required Hours/Week</label>
                      <input
                        type="number"
                        {...register("hoursPerWeek", { valueAsNumber: true })}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      />
                    </div>

                    {/* Job Status */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Job Status</label>
                      <select
                        {...register("jobStatus")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs font-semibold text-green-700"
                      >
                        <option value="Active">Active</option>
                        <option value="Closed">Closed</option>
                        <option value="Hold">Hold</option>
                      </select>
                    </div>

                    {/* Client */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Client *</label>
                      <select
                        {...register("client")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="">-- Select Client --</option>
                        <option value="A2C Consulting">A2C Consulting</option>
                        <option value="Cleo Consulting INC">Cleo Consulting INC</option>
                        <option value="Zen & Art">Zen & Art</option>
                        <option value="Morph Enterprise">Morph Enterprise</option>
                      </select>
                      {errors.client && (
                        <p className="text-[10px] text-destructive font-bold">{errors.client.message}</p>
                      )}
                    </div>

                    {/* Client Job ID */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Client Job ID</label>
                      <input
                        type="text"
                        {...register("clientJobId")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                        placeholder="e.g. REQ-9941"
                      />
                    </div>

                    {/* Priority */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Priority</label>
                      <select
                        {...register("priority")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>

                    {/* Work Auth */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Work Authorization *</label>
                      <select
                        {...register("workAuthorization")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="US Citizen / Green Card">US Citizen / Green Card</option>
                        <option value="US Citizen / GC / H1B">US Citizen / GC / H1B</option>
                        <option value="H1B / EAD / OPT">H1B / EAD / OPT</option>
                        <option value="All authorized to work">All authorized to work</option>
                      </select>
                    </div>

                    {/* Tax Terms */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Tax Terms *</label>
                      <select
                        {...register("taxTerms")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="C2C">C2C</option>
                        <option value="W2">W2</option>
                        <option value="1099">1099</option>
                      </select>
                    </div>

                    {/* Location Autocomplete */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Location Autocomplete</label>
                      <input
                        type="text"
                        {...register("locationAutocomplete")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                        placeholder="e.g. Plano, TX"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* -------------------- SKILLS SECTION -------------------- */}
              <div className="bg-card border rounded shadow-sm overflow-hidden">
                <SectionHeader title="Skills" sectionKey="skills" />
                {!collapsedSections.skills && (
                  <div className="p-4 space-y-4 text-xs">
                    <div className="grid grid-cols-4 gap-4">
                      {/* Industry */}
                      <div className="space-y-1">
                        <label className="font-semibold text-default-700">Industry</label>
                        <input
                          type="text"
                          {...register("industry")}
                          className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                          placeholder="e.g. Banking / FinTech"
                        />
                      </div>

                      {/* Degree */}
                      <div className="space-y-1">
                        <label className="font-semibold text-default-700">Degree</label>
                        <input
                          type="text"
                          {...register("degree")}
                          className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                          placeholder="e.g. BS / MS in Computer Science"
                        />
                      </div>

                      {/* Experience Min */}
                      <div className="space-y-1">
                        <label className="font-semibold text-default-700">Experience Min (Years)</label>
                        <input
                          type="number"
                          {...register("expMin", { valueAsNumber: true })}
                          className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                        />
                      </div>

                      {/* Experience Max */}
                      <div className="space-y-1">
                        <label className="font-semibold text-default-700">Experience Max (Years)</label>
                        <input
                          type="number"
                          {...register("expMax", { valueAsNumber: true })}
                          className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                        />
                      </div>
                    </div>

                    {/* Skill Tag Inputs */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Primary Skills */}
                      <div className="space-y-2">
                        <label className="font-semibold text-default-700">Primary Skills (Press Enter to add)</label>
                        <div className="flex flex-wrap gap-1.5 p-2 border rounded bg-background min-h-[42px] items-center">
                          {primarySkills.map((tag) => (
                            <Badge
                              key={tag}
                              className="bg-primary/10 border-primary text-primary text-[10px] font-semibold flex items-center gap-1 shadow-none"
                            >
                              {tag}
                              <button
                                type="button"
                                onClick={() => removePrimarySkill(tag)}
                                className="hover:text-destructive text-primary/70 transition-colors"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                          <input
                            type="text"
                            placeholder="Add Skill..."
                            value={newPrimarySkill}
                            onChange={(e) => setNewPrimarySkill(e.target.value)}
                            onKeyDown={addPrimarySkill}
                            className="bg-transparent border-none outline-none text-xs flex-1 min-w-[80px]"
                          />
                        </div>
                      </div>

                      {/* Secondary Skills */}
                      <div className="space-y-2">
                        <label className="font-semibold text-default-700">Secondary Skills (Press Enter to add)</label>
                        <div className="flex flex-wrap gap-1.5 p-2 border rounded bg-background min-h-[42px] items-center">
                          {secondarySkills.map((tag) => (
                            <Badge
                              key={tag}
                              className="bg-default-100 border text-default-700 text-[10px] font-semibold flex items-center gap-1 shadow-none"
                            >
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeSecondarySkill(tag)}
                                className="hover:text-destructive text-default-500 transition-colors"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                          <input
                            type="text"
                            placeholder="Add Skill..."
                            value={newSecondarySkill}
                            onChange={(e) => setNewSecondarySkill(e.target.value)}
                            onKeyDown={addSecondarySkill}
                            className="bg-transparent border-none outline-none text-xs flex-1 min-w-[80px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* -------------------- ORGANIZATIONAL INFORMATION -------------------- */}
              <div className="bg-card border rounded shadow-sm overflow-hidden">
                <SectionHeader title="Organizational Information" sectionKey="orgInfo" />
                {!collapsedSections.orgInfo && (
                  <div className="p-4 grid grid-cols-4 gap-4 text-xs">
                    {/* Positions */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Number of Positions</label>
                      <input
                        type="number"
                        {...register("numPositions", { valueAsNumber: true })}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      />
                    </div>

                    {/* Max Submissions */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Maximum Allowed Submissions</label>
                      <input
                        type="number"
                        {...register("maxSubmissions", { valueAsNumber: true })}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      />
                    </div>

                    {/* Department */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Department</label>
                      <select
                        {...register("department")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="IT Services">IT Services</option>
                        <option value="Operations">Operations</option>
                        <option value="Sales">Sales</option>
                      </select>
                    </div>

                    {/* Sales Manager */}
                    <div className="space-y-1">
                      <label className="font-semibold text-default-700">Sales Manager</label>
                      <select
                        {...register("salesManager")}
                        className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary text-xs"
                      >
                        <option value="Sanjay Kumar">Sanjay Kumar</option>
                        <option value="Kunal Sharma">Kunal Sharma</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* -------------------- JOB DESCRIPTION -------------------- */}
              <div className="bg-card border rounded shadow-sm overflow-hidden">
                <SectionHeader title="Job Description & WYSIWYG Editor" sectionKey="jobDescription" />
                {!collapsedSections.jobDescription && (
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between bg-default-50 border rounded-t p-2">
                      {/* Editor formatting toolbar */}
                      <div className="flex items-center gap-1 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            toast.info("Bold style applied");
                          }}
                          className="px-2 py-1 hover:bg-default-200 rounded font-bold text-xs"
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toast.info("Italic style applied");
                          }}
                          className="px-2 py-1 hover:bg-default-200 rounded italic text-xs"
                        >
                          I
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toast.info("Underline style applied");
                          }}
                          className="px-2 py-1 hover:bg-default-200 rounded underline text-xs"
                        >
                          U
                        </button>
                        <span className="w-px h-4 bg-default-300 mx-1" />
                        <button
                          type="button"
                          onClick={() => {
                            toast.info("Bullet list inserted");
                          }}
                          className="px-2 py-1 hover:bg-default-200 rounded text-xs"
                        >
                          • Bullet List
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toast.info("Table template inserted");
                          }}
                          className="px-2 py-1 hover:bg-default-200 rounded text-xs"
                        >
                          [Table]
                        </button>
                      </div>

                      {/* Source Mode Toggle */}
                      <button
                        type="button"
                        onClick={() => setIsHtmlMode(!isHtmlMode)}
                        className={cn(
                          "px-3 py-1 rounded text-xs font-semibold border transition-colors",
                          isHtmlMode ? "bg-primary text-white" : "hover:bg-default-200 text-default-700"
                        )}
                      >
                        {isHtmlMode ? "View Rich Text" : "HTML Source"}
                      </button>
                    </div>

                    <div className="relative">
                      {isHtmlMode ? (
                        <textarea
                          {...register("jobDescription")}
                          className="w-full h-64 bg-default-50 border border-t-0 rounded-b p-3 outline-none text-xs font-mono resize-none leading-relaxed"
                          placeholder="HTML Raw Content..."
                        />
                      ) : (
                        <textarea
                          {...register("jobDescription")}
                          className="w-full h-64 bg-background border border-t-0 rounded-b p-3 outline-none text-xs resize-none leading-relaxed"
                          placeholder="Type or paste rich job descriptions here..."
                        />
                      )}
                    </div>
                    {errors.jobDescription && (
                      <p className="text-[10px] text-destructive font-bold">{errors.jobDescription.message}</p>
                    )}
                  </div>
                )}
              </div>

              {/* -------------------- CAREER PORTAL SETTINGS -------------------- */}
              <div className="bg-card border rounded shadow-sm overflow-hidden">
                <SectionHeader title="Career Portal Settings" sectionKey="portalSettings" />
                {!collapsedSections.portalSettings && (
                  <div className="p-4 space-y-3 text-xs select-none">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold text-default-800">
                      <input
                        type="checkbox"
                        {...register("postToPortal")}
                        className="h-4 w-4 accent-primary rounded"
                      />
                      <span>Post Job on Career Portal</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-semibold text-default-800">
                      <input
                        type="checkbox"
                        {...register("displayContactOnPortal")}
                        className="h-4 w-4 accent-primary rounded"
                      />
                      <span>Display Contact Details on Career Portal</span>
                    </label>
                  </div>
                )}
              </div>

              {/* -------------------- DOCUMENTS -------------------- */}
              <div className="bg-card border rounded shadow-sm overflow-hidden">
                <SectionHeader title="Documents & Resume Templates" sectionKey="documents" />
                {!collapsedSections.documents && (
                  <div className="p-4 space-y-4 text-xs">
                    {/* Drag and Drop Zone */}
                    <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center bg-default-50/20 hover:bg-default-50/50 transition-colors relative cursor-pointer group">
                      <Cloud className="h-8 w-8 text-default-400 group-hover:text-primary transition-colors" />
                      <p className="text-xs font-semibold text-default-700 mt-2">
                        Drag & Drop document here, or <span className="text-primary hover:underline">Browse files</span>
                      </p>
                      <p className="text-[10px] text-default-500 mt-0.5">
                        PDF, DOCX, or TXT up to 10MB
                      </p>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>

                    {/* Dropbox Sim */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => toast.success("Connected to Dropbox catalog")}
                        className="flex items-center gap-1.5 px-3 py-1.5 border rounded bg-background hover:bg-default-100 text-xs font-semibold text-default-700 transition-colors"
                      >
                        Connect Dropbox
                      </button>
                      <button
                        type="button"
                        onClick={() => toast.success("Connected to OneDrive catalog")}
                        className="flex items-center gap-1.5 px-3 py-1.5 border rounded bg-background hover:bg-default-100 text-xs font-semibold text-default-700 transition-colors"
                      >
                        Connect OneDrive
                      </button>
                    </div>

                    {/* Uploaded List */}
                    {uploadedFiles.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t">
                        <div className="text-[11px] font-bold text-default-600 uppercase tracking-wider">
                          Uploaded Files ({uploadedFiles.length})
                        </div>
                        {uploadedFiles.map((file, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2 bg-default-50 rounded border"
                          >
                            <span className="font-semibold text-default-800 truncate">{file.name}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-default-500 font-medium text-[10px]">{file.size}</span>
                              <button
                                type="button"
                                onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== idx))}
                                className="text-default-400 hover:text-destructive transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
