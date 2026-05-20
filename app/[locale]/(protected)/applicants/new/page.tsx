"use client";

import React, { useState } from "react";
import { useRouter } from "@/components/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import {
  UploadCloud,
  UserPlus,
  CloudLightning,
  Files,
  ArrowLeft,
  X,
  Plus,
  Trash2,
  Check,
  Building,
  GraduationCap,
  Award,
  Globe,
  Briefcase,
  FileText,
  User,
  ShieldCheck,
  AlertTriangle,
  FolderOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Detailed Validation Schema matching all recruiter fields
const applicantFormSchema = zod.object({
  firstName: zod.string().min(1, "First Name is required"),
  middleName: zod.string().optional(),
  lastName: zod.string().min(1, "Last Name is required"),
  nickName: zod.string().optional(),
  email: zod.string().email("Invalid email address"),
  alternateEmail: zod.string().email("Invalid alternate email").optional().or(zod.literal("")),
  homePhone: zod.string().optional(),
  mobile: zod.string().min(1, "Mobile number is required"),
  workPhone: zod.string().optional(),
  otherPhone: zod.string().optional(),
  dob: zod.string().optional(),
  ssn: zod.string().optional(),
  linkedinUrl: zod.string().url("Invalid URL").optional().or(zod.literal("")),
  workAuthorization: zod.string().min(1, "Work Authorization is required"),
  clearance: zod.enum(["Yes", "No"]).default("No"),
  address: zod.string().optional(),
  city: zod.string().min(1, "City is required"),
  state: zod.string().min(1, "State is required"),
  country: zod.string().default("United States"),
  zipCode: zod.string().optional(),
  source: zod.string().min(1, "Source is required"),
  expYears: zod.number().min(0).default(0),
  expMonths: zod.number().min(0).max(11).default(0),
  status: zod.string().default("New lead"),
  group: zod.string().optional(),
  referredBy: zod.string().optional(),
  jobTitle: zod.string().min(1, "Job Title is required"),
  expectedPay: zod.string().optional(),
  ownership: zod.string().default("Sahadeb Sen"),
  relocation: zod.enum(["Yes", "No"]).default("No"),
  primarySkills: zod.string().optional(),
  technology: zod.string().optional(),
  taxTerms: zod.string().optional(),
  noticePeriod: zod.string().optional(),
  currentCtc: zod.string().optional(),
  currentCompany: zod.string().optional(),
  function: zod.string().optional(),
  workAuthExpiry: zod.string().optional(),
  gpa: zod.string().optional(),
  nationality: zod.string().optional(),
  referenceId: zod.string().optional(),
  additionalComments: zod.string().optional(),
});

type ApplicantFormValues = zod.infer<typeof applicantFormSchema>;

export default function NewApplicantPage() {
  const router = useRouter();

  // Workflow state: 'landing' | 'manual' | 'parse'
  const [activeWorkflow, setActiveWorkflow] = useState<"landing" | "manual" | "parse">("landing");

  // Sidebar navigation active section
  const [activeSection, setActiveSection] = useState("personal");

  // Multi-card additions state
  const [educationList, setEducationList] = useState<any[]>([
    { schoolName: "Stanford University", degree: "Master of Science", yearCompleted: "2021", major: "Computer Science", gpa: "3.8", country: "United States", state: "California", city: "Stanford", higherEducation: true }
  ]);
  const [certificationsList, setCertificationsList] = useState<any[]>([
    { certification: "AWS Certified Solutions Architect", yearCompleted: "2023", comments: "Valid till 2026" }
  ]);
  const [workExperienceList, setWorkExperienceList] = useState<any[]>([
    { companyName: "Google LLC", designation: "Software Engineer", startDate: "2021-06-15", endDate: "2024-02-28", currentCompany: false, description: "Worked on Cloud Platform Infrastructure tools." }
  ]);
  const [languagesList, setLanguagesList] = useState<any[]>([
    { language: "English", proficiency: "Professional" }
  ]);

  // Documents state
  const [documentsList, setDocumentsList] = useState<any[]>([
    { title: "Manoj_Duggi_Resume", type: "Resume", attachment: "Manoj_Duggi_Resume.pdf", visibility: "Public", comments: "Primary resume" }
  ]);

  // Employer state
  const [employerMode, setEmployerMode] = useState<"new" | "existing">("new");
  const [employerDetails, setEmployerDetails] = useState({
    vendorContact: "Select Contact",
    firstName: "",
    lastName: "",
    employerName: "",
    officeNumber: "",
    emailId: "",
    mobile: "",
    extension: "",
    status: "Active"
  });

  // AI parsing text & file states
  const [parseText, setParseText] = useState("");
  const [parseFile, setParseFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsingStep, setParsingStep] = useState("Initializing Parser Engine...");
  const [parserTab, setParserTab] = useState<"upload" | "text">("upload");

  // Duplicate detection popup
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset
  } = useForm<ApplicantFormValues>({
    resolver: zodResolver(applicantFormSchema),
    defaultValues: {
      country: "United States",
      clearance: "No",
      status: "New lead",
      ownership: "Sahadeb Sen (sahadeb@enfysync.com)",
      relocation: "No",
      expYears: 5,
      expMonths: 2,
      source: "Dice",
      workAuthorization: "US Citizen",
      city: "",
      state: "",
      jobTitle: ""
    }
  });

  const watchedEmail = watch("email");

  // Duplicate detection simulation
  React.useEffect(() => {
    if (watchedEmail && watchedEmail.toLowerCase().includes("manoj")) {
      setDuplicateWarning("Warning: An applicant with the email address 'manoj.k776@gmail.com' already exists in the system (Applicant ID: APP-48168).");
    } else {
      setDuplicateWarning(null);
    }
  }, [watchedEmail]);

  // AI Resume Parser active trigger
  const runAiParser = async () => {
    if (!parseFile && !parseText.trim()) {
      toast.error("Please upload a file or paste resume text to parse");
      return;
    }

    setIsParsing(true);
    setParsingStep("Initializing parser engine connection...");

    // Micro-animations steps indicator
    const steps = [
      "Uploading candidate CV to secure server...",
      "Analyzing layout structural layers (PDF/Docx/TXT)...",
      "Running Gemini AI structural extraction...",
      "Resolving tech skill aliases against master dictionaries...",
      "Normalizing location, title, and company names...",
      "Structuring experience timeline and education details...",
      "Saving candidate record to Supabase database..."
    ];
    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < steps.length - 1) {
        stepIndex++;
        setParsingStep(steps[stepIndex]);
      }
    }, 2200);

    try {
      let response;
      if (parseFile) {
        const formData = new FormData();
        formData.append("file", parseFile);
        response = await fetch("/api/candidates/parse", {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch("/api/candidates/parse", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text: parseText }),
        });
      }

      clearInterval(interval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to process candidate.");
      }

      const result = await response.json();
      console.log("[PARSER CLIENT] Raw parse result:", result);

      if (result.status === "completed" || result.status === "success" || result.data) {
        const parsed = result.data || result;
        
        // 1. Process candidate name
        const fullName = parsed.candidate_name || "";
        const nameParts = fullName.trim().split(/\s+/);
        if (nameParts.length > 0) {
          setValue("firstName", nameParts[0]);
          if (nameParts.length > 2) {
            setValue("middleName", nameParts.slice(1, -1).join(" "));
            setValue("lastName", nameParts[nameParts.length - 1]);
          } else if (nameParts.length === 2) {
            setValue("lastName", nameParts[1]);
          } else {
            setValue("lastName", "");
          }
        }

        // 2. Process emails & phones
        const contact = parsed.contact || {};
        const emails = contact.emails || [];
        const phones = contact.phones || [];
        setValue("email", emails[0] || "");
        setValue("mobile", phones[0] || "");

        // 3. Location (City, State)
        const locationObj = parsed.ats_normalized?.location || {};
        const rawLoc = locationObj.raw || "";
        const canonLoc = locationObj.canonical || "";
        const locParts = (canonLoc || rawLoc).split(/,\s*/);
        if (locParts.length > 1) {
          setValue("city", locParts[0]);
          setValue("state", locParts[1]);
        } else {
          setValue("city", rawLoc || canonLoc || "");
          setValue("state", "");
        }

        // 4. Job Title
        const designations = parsed.ats_normalized?.designations || [];
        const defaultTitle = designations[0]?.canonical || designations[0]?.raw || "";
        setValue("jobTitle", defaultTitle || parsed.experience_detailed?.[0]?.role || "");

        // 5. Experience Years
        const totalYrs = parsed.experience?.total_years || 0;
        setValue("expYears", Math.floor(totalYrs));
        setValue("expMonths", Math.round((totalYrs - Math.floor(totalYrs)) * 12));

        // 6. Work Authorization
        const auth = parsed.work_authorization || "";
        if (auth.toLowerCase().includes("citizen")) {
          setValue("workAuthorization", "US Citizen");
        } else if (auth.toLowerCase().includes("h1")) {
          setValue("workAuthorization", "Have H1 Visa");
        } else if (auth.toLowerCase().includes("ead")) {
          setValue("workAuthorization", "Employment Auth. Document");
        } else if (auth.toLowerCase().includes("tn")) {
          setValue("workAuthorization", "TN Permit Holder");
        } else {
          setValue("workAuthorization", "US Citizen");
        }

        // 7. Primary Skills
        const skills = parsed.skills || [];
        setValue("primarySkills", skills.join(", "));

        // 8. Experience timeline list
        const expDetailed = parsed.experience_detailed || [];
        if (expDetailed.length > 0) {
          setWorkExperienceList(
            expDetailed.map((exp: any) => ({
              companyName: exp.company || "",
              designation: exp.role || "",
              startDate: exp.start_date || "",
              endDate: exp.end_date || "",
              currentCompany: exp.is_current || false,
              description: exp.description || "",
            }))
          );
        }

        // 9. Education list
        const degrees = parsed.ats_normalized?.degrees || [];
        if (degrees.length > 0) {
          setEducationList(
            degrees.map((deg: any) => ({
              schoolName: "",
              degree: deg.canonical || deg.raw || "",
              yearCompleted: "",
              major: "",
              gpa: "",
              country: "United States",
              state: "",
              city: "",
              higherEducation: true,
            }))
          );
        }

        // 10. Documents List
        const displayFileName = parseFile ? parseFile.name : "extracted_resume.txt";
        setDocumentsList([
          {
            title: displayFileName.replace(/\.[^/.]+$/, ""),
            type: "Resume",
            attachment: displayFileName,
            visibility: "Public",
            comments: "Extracted and structured via AI Parser Engine.",
          },
        ]);

        toast.success("AI Parser extracted candidate profile successfully!");
        setActiveWorkflow("manual");
      } else {
        throw new Error(result.message || "Failed to parse resume.");
      }
    } catch (error: any) {
      console.error("[PARSER CLIENT] AI parsing failed:", error);
      toast.error(error.message || "Failed to connect to AI Parser service.");
    } finally {
      setIsParsing(false);
      clearInterval(interval);
    }
  };

  const handleFormSubmit = (values: ApplicantFormValues) => {
    toast.success("Applicant Profile Created Successfully!");
    router.push("/applicants");
  };

  return (
    <div className="h-full flex flex-col min-h-0 bg-[#f4f6f9] relative">
      {/* -------------------- ACTION WIZARD HEADER -------------------- */}
      <div className="bg-background border-b px-4 py-3 shrink-0 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (activeWorkflow !== "landing") {
                setActiveWorkflow("landing");
              } else {
                router.push("/applicants");
              }
            }}
            className="p-1.5 hover:bg-default-100 rounded text-default-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-default-900">Add Applicant</h1>
            <p className="text-[11px] text-default-500 font-medium mt-0.5">
              enfycon Recruitment Workspace & Onboarding System
            </p>
          </div>
        </div>

        {activeWorkflow !== "landing" && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                reset();
                toast.success("Form fields reset to default values");
              }}
              className="px-3.5 py-1.5 border rounded bg-background hover:bg-default-50 text-xs font-bold text-default-700 shadow-sm transition-colors"
            >
              Reset
            </button>
            <Button
              onClick={handleSubmit(handleFormSubmit)}
              size="sm"
              className="h-8.5 font-bold bg-primary text-white shadow hover:bg-primary/95 px-5"
            >
              Save and Continue
            </Button>
          </div>
        )}
      </div>

      {/* -------------------- WIZARD BODY CONTENT -------------------- */}
      <div className="flex-1 overflow-hidden flex min-h-0">
        {/* LANDING PAGE OPTION CARDS */}
        {activeWorkflow === "landing" && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
            <div className="grid grid-cols-3 gap-5 max-w-[900px] w-full">
              {/* Option 1: Parse Resume */}
              <div
                onClick={() => setActiveWorkflow("parse")}
                className="bg-[#2ca6db] text-white p-6 rounded shadow cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all flex flex-col items-center justify-center text-center space-y-3.5 select-none"
              >
                <UploadCloud className="h-10 w-10" />
                <span className="font-bold text-sm tracking-wide">Parse Resume</span>
              </div>

              {/* Option 2: Manual Creation */}
              <div
                onClick={() => setActiveWorkflow("manual")}
                className="bg-[#7cb342] text-white p-6 rounded shadow cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all flex flex-col items-center justify-center text-center space-y-3.5 select-none"
              >
                <UserPlus className="h-10 w-10" />
                <span className="font-bold text-sm tracking-wide">Manual Creation</span>
              </div>

              {/* Option 3: Dropbox */}
              <div
                onClick={() => toast.info("Dropbox integration opened")}
                className="bg-[#506e7a] text-white p-6 rounded shadow cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all flex flex-col items-center justify-center text-center space-y-3.5 select-none"
              >
                <FolderOpen className="h-10 w-10" />
                <span className="font-bold text-sm tracking-wide">Drop Box</span>
              </div>

              {/* Option 4: Box */}
              <div
                onClick={() => toast.info("Box integration opened")}
                className="bg-[#9a72b8] text-white p-6 rounded shadow cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all flex flex-col items-center justify-center text-center space-y-3.5 select-none"
              >
                <Briefcase className="h-10 w-10" />
                <span className="font-bold text-sm tracking-wide">Box</span>
              </div>

              {/* Option 5: OneDrive */}
              <div
                onClick={() => toast.info("OneDrive integration opened")}
                className="bg-[#0e4e97] text-white p-6 rounded shadow cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all flex flex-col items-center justify-center text-center space-y-3.5 select-none"
              >
                <CloudLightning className="h-10 w-10" />
                <span className="font-bold text-sm tracking-wide">OneDrive</span>
              </div>

              {/* Option 6: Bulk Parsing */}
              <div
                onClick={() => toast.info("Bulk Resume Parser opened")}
                className="bg-[#ec709f] text-white p-6 rounded shadow cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all flex flex-col items-center justify-center text-center space-y-3.5 select-none"
              >
                <Files className="h-10 w-10" />
                <span className="font-bold text-sm tracking-wide">Bulk Parsing</span>
              </div>
            </div>

            <p className="text-xs text-default-500 font-semibold flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              Save time by importing your information into our system automatically
            </p>
          </div>
        )}

        {/* AI PARSER WIZARD SCREEN */}
        {activeWorkflow === "parse" && (
          <div className="flex-1 flex flex-col p-6 space-y-4 max-w-[850px] mx-auto overflow-y-auto justify-center select-none">
            <div className="bg-background border rounded-xl p-6 shadow-md relative overflow-hidden">
              
              {/* Pulsing AI Scanner Overlay when parsing */}
              {isParsing && (
                <div className="absolute inset-0 bg-background/95 flex flex-col items-center justify-center p-8 space-y-6 z-55 animate-fade-in backdrop-blur-sm">
                  <div className="relative flex items-center justify-center">
                    {/* Pulsing glow circles */}
                    <div className="absolute h-24 w-24 bg-primary/20 rounded-full animate-ping" />
                    <div className="absolute h-16 w-16 bg-cyan-400/20 rounded-full animate-pulse" />
                    {/* Spinning ring */}
                    <div className="animate-spin rounded-full h-14 w-14 border-t-2 border-b-2 border-primary border-r-2 border-r-cyan-400" />
                  </div>
                  
                  <div className="text-center space-y-2 max-w-[450px]">
                    <h3 className="text-base font-extrabold text-default-900 tracking-wide uppercase flex items-center justify-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                      Candidate AI Extraction Active
                    </h3>
                    <p className="text-xs font-semibold text-default-500 min-h-[16px] text-primary animate-pulse">
                      {parsingStep}
                    </p>
                  </div>

                  {/* Animated Loader Bar */}
                  <div className="w-full max-w-[320px] bg-default-100 h-1.5 rounded-full overflow-hidden border">
                    <div className="bg-gradient-to-r from-primary to-cyan-400 h-full rounded-full animate-[progress_15s_ease-in-out_infinite]" style={{ width: "65%" }} />
                  </div>
                  <span className="text-[10px] font-bold text-default-400">Please do not refresh this page. Seeding candidate aliases...</span>
                </div>
              )}

              <div className="border-b pb-4 mb-5 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-extrabold text-default-900 flex items-center gap-1.5">
                    <CloudLightning className="h-5 w-5 text-primary" />
                    AI Sourcing & Onboarding Wizard
                  </h2>
                  <p className="text-[11px] text-default-500 font-medium mt-0.5">
                    Extract, structure, and resolve candidates against Ceipal master registers automatically.
                  </p>
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/15 border-none font-bold select-none text-[10px]">
                  Powered by Gemini 2.5
                </Badge>
              </div>

              {/* Parsing Method Tabs Selection */}
              <div className="grid grid-cols-2 gap-2 bg-default-50 p-1 rounded-lg border mb-5">
                <button
                  type="button"
                  onClick={() => setParserTab("upload")}
                  className={cn(
                    "flex items-center justify-center gap-2 py-2 rounded-md text-xs font-bold transition-all",
                    parserTab === "upload"
                      ? "bg-white text-default-900 shadow-sm border border-default-100"
                      : "text-default-500 hover:text-default-800"
                  )}
                >
                  <UploadCloud className="h-4 w-4" />
                  Upload Resume File
                </button>
                <button
                  type="button"
                  onClick={() => setParserTab("text")}
                  className={cn(
                    "flex items-center justify-center gap-2 py-2 rounded-md text-xs font-bold transition-all",
                    parserTab === "text"
                      ? "bg-white text-default-900 shadow-sm border border-default-100"
                      : "text-default-500 hover:text-default-800"
                  )}
                >
                  <FileText className="h-4 w-4" />
                  Paste Resume Text
                </button>
              </div>

              {/* Tab 1: File Uploader */}
              {parserTab === "upload" && (
                <div className="space-y-4">
                  {!parseFile ? (
                    <label className="border-2 border-dashed border-default-300 rounded-xl p-8 bg-default-50/50 hover:bg-default-50 transition-all flex flex-col items-center justify-center space-y-3 cursor-pointer group text-center select-none">
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setParseFile(e.target.files[0]);
                          }
                        }}
                      />
                      <div className="p-3 bg-primary/10 rounded-full text-primary group-hover:scale-105 transition-transform">
                        <UploadCloud className="h-7 w-7" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-default-850 block">Select Candidate Resume</span>
                        <span className="text-[10px] text-default-400 mt-1 block">Supports PDF, DOCX, or Plain TXT files up to 10MB</span>
                      </div>
                    </label>
                  ) : (
                    <div className="border rounded-xl p-4 bg-primary-50/10 border-primary/20 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-primary/10 rounded-lg text-primary">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-default-900 block truncate max-w-[350px]">
                            {parseFile.name}
                          </span>
                          <span className="text-[10px] text-default-500 font-medium">
                            {(parseFile.size / 1024).toFixed(1)} KB • {parseFile.type.split("/")[1]?.toUpperCase() || "Document"}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setParseFile(null)}
                        className="p-1.5 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Plain Text Area */}
              {parserTab === "text" && (
                <div className="space-y-2">
                  <textarea
                    value={parseText}
                    onChange={(e) => setParseText(e.target.value)}
                    placeholder="Paste full candidate resume biography details or parsed email text blocks here..."
                    className="w-full h-72 bg-default-50 border rounded-lg p-3.5 text-xs outline-none focus:border-primary font-mono focus:bg-background transition-all"
                  />
                </div>
              )}

              <div className="flex justify-between items-center border-t pt-4 mt-5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setParseFile(null);
                    setParseText("");
                    setActiveWorkflow("landing");
                  }}
                  className="font-bold border bg-background hover:bg-default-50 text-default-700 h-9 px-4 text-xs"
                >
                  Back to Sourcing
                </Button>
                
                <Button
                  onClick={runAiParser}
                  size="sm"
                  className="bg-primary hover:bg-primary/95 text-white font-bold h-9 px-6 text-xs flex items-center gap-1.5 shadow"
                >
                  <CloudLightning className="h-3.5 w-3.5" />
                  Run AI Candidate Scan
                </Button>
              </div>

            </div>
          </div>
        )}

        {/* MANUAL FORM EXPERIENCE WITH LEFT SIDEBAR STICKY NAVIGATION */}
        {activeWorkflow === "manual" && (
          <div className="flex-1 flex min-h-0">
            {/* LEFT SIDEBAR STICKY NAVIGATION */}
            <div className="w-[240px] bg-background border-r flex flex-col shrink-0 select-none">
              <div className="p-3 border-b">
                <span className="text-[10px] font-bold text-default-400 uppercase tracking-widest">
                  Onboarding Sections
                </span>
              </div>
              <nav className="flex-1 p-2 space-y-1">
                {[
                  { id: "personal", label: "Personal Details", icon: User },
                  { id: "documents", label: "Documents", icon: FileText },
                  { id: "education", label: "Education Details", icon: GraduationCap },
                  { id: "certifications", label: "Certifications", icon: Award },
                  { id: "languages", label: "Languages", icon: Globe },
                  { id: "work", label: "Work Experience", icon: Briefcase },
                  { id: "employer", label: "Employer Details", icon: Building },
                ].map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => setActiveSection(sec.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded text-left transition-all text-xs font-bold relative group",
                        isActive
                          ? "bg-primary text-white shadow-sm"
                          : "text-default-700 hover:bg-default-100 hover:text-default-950"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <sec.icon className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-default-400")} />
                        <span>{sec.label}</span>
                      </div>
                      {isActive && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[6px] border-r-background mr-[-4px]" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* MAIN FORM CONTAINER (Conditional view per section) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f4f6f9]">
              {/* Validation errors summary badge */}
              {Object.keys(errors).length > 0 && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded text-destructive flex items-center gap-2 text-xs font-semibold">
                  <X className="h-4 w-4 shrink-0" />
                  <span>
                    Form validation failed. Please check the {Object.keys(errors).length} highlighted fields below before submitting.
                  </span>
                </div>
              )}

              {/* Duplicate Warning */}
              {duplicateWarning && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 flex items-center gap-2 text-xs font-semibold">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>{duplicateWarning}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                {/* SECTION: PERSONAL DETAILS */}
                {activeSection === "personal" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Personal Details</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">1 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4">
                      {/* Avatar Upload */}
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-default-100 border flex items-center justify-center text-default-400 font-bold overflow-hidden select-none hover:bg-default-200 cursor-pointer">
                          <User className="h-8 w-8" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-default-800 block">Profile Photo</span>
                          <span className="text-[10px] text-default-500">Upload profile image for recruiter identification.</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-xs">
                        {/* Name Grid */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">First Name *</label>
                          <input type="text" {...register("firstName")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.firstName && <p className="text-[10px] text-destructive font-bold">{errors.firstName.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Middle Name</label>
                          <input type="text" {...register("middleName")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Last Name *</label>
                          <input type="text" {...register("lastName")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.lastName && <p className="text-[10px] text-destructive font-bold">{errors.lastName.message}</p>}
                        </div>

                        {/* Email Address */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Email Address *</label>
                          <input type="email" {...register("email")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.email && <p className="text-[10px] text-destructive font-bold">{errors.email.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Alternate Email Address</label>
                          <input type="email" {...register("alternateEmail")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.alternateEmail && <p className="text-[10px] text-destructive font-bold">{errors.alternateEmail.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Nick Name</label>
                          <input type="text" {...register("nickName")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>

                        {/* Phone Contacts */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Mobile Phone *</label>
                          <input type="text" {...register("mobile")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.mobile && <p className="text-[10px] text-destructive font-bold">{errors.mobile.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Home Phone</label>
                          <input type="text" {...register("homePhone")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Work Phone</label>
                          <input type="text" {...register("workPhone")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>

                        {/* Details */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Date of Birth</label>
                          <input type="date" {...register("dob")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">SSN (Last 4 digits)</label>
                          <input type="password" maxLength={4} {...register("ssn")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" placeholder="XXXX" />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">LinkedIn Profile URL</label>
                          <input type="text" {...register("linkedinUrl")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>

                        {/* Location Details */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">City *</label>
                          <input type="text" {...register("city")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.city && <p className="text-[10px] text-destructive font-bold">{errors.city.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">State *</label>
                          <input type="text" {...register("state")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.state && <p className="text-[10px] text-destructive font-bold">{errors.state.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Zip Code</label>
                          <input type="text" {...register("zipCode")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                        </div>

                        {/* Dynamic fields */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Work Authorization *</label>
                          <select {...register("workAuthorization")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary">
                            <option value="US Citizen">US Citizen</option>
                            <option value="Have H1 Visa">Have H1 Visa</option>
                            <option value="Employment Auth. Document">Employment Auth. Document</option>
                            <option value="TN Permit Holder">TN Permit Holder</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Clearance</label>
                          <select {...register("clearance")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary">
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Sourced From *</label>
                          <select {...register("source")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary">
                            <option value="Dice">Dice</option>
                            <option value="Monster">Monster</option>
                            <option value="Indeed">Indeed</option>
                            <option value="LinkedIn">LinkedIn</option>
                          </select>
                        </div>

                        {/* Experience */}
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Experience Years / Months</label>
                          <div className="flex gap-1">
                            <input type="number" {...register("expYears", { valueAsNumber: true })} className="w-1/2 bg-background border rounded px-2 py-1.5 outline-none focus:border-primary" />
                            <input type="number" {...register("expMonths", { valueAsNumber: true })} className="w-1/2 bg-background border rounded px-2 py-1.5 outline-none focus:border-primary" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Job Title *</label>
                          <input type="text" {...register("jobTitle")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                          {errors.jobTitle && <p className="text-[10px] text-destructive font-bold">{errors.jobTitle.message}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Ownership</label>
                          <input type="text" {...register("ownership")} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary bg-default-50 text-default-600" readOnly />
                        </div>
                      </div>

                      {/* Full Width Address */}
                      <div className="space-y-1 text-xs">
                        <label className="font-semibold text-default-700">Full Address</label>
                        <textarea {...register("address")} className="w-full h-16 bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary" />
                      </div>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-end gap-2">
                      <Button type="button" onClick={() => setActiveSection("documents")} className="bg-primary text-white text-xs">
                        Save and Continue
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION: DOCUMENTS */}
                {activeSection === "documents" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Documents & Attachments</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">2 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4">
                      {/* Drag & Drop */}
                      <div className="border-2 border-dashed border-default-300 rounded p-6 bg-default-50/50 text-center flex flex-col items-center justify-center space-y-2 cursor-pointer hover:bg-default-50 transition-colors">
                        <UploadCloud className="h-8 w-8 text-primary" />
                        <span className="text-xs font-bold text-default-800">Drag & Drop Resume here, or browse files</span>
                        <span className="text-[10px] text-default-500">Supports PDF, DOCX, or TXT up to 10MB</span>
                      </div>

                      {/* Added Documents List */}
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-default-800">Uploaded Documents</span>
                        {documentsList.map((doc, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2.5 bg-background border rounded text-xs">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-primary" />
                              <div>
                                <span className="font-bold block">{doc.title} ({doc.type})</span>
                                <span className="text-[10px] text-default-500">{doc.attachment} • Visibility: {doc.visibility}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setDocumentsList((prev) => prev.filter((_, i) => i !== idx))}
                              className="p-1 hover:bg-default-100 rounded text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setActiveSection("personal")} className="text-xs">
                        Back
                      </Button>
                      <Button type="button" onClick={() => setActiveSection("education")} className="bg-primary text-white text-xs">
                        Save and Continue
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION: EDUCATION DETAILS */}
                {activeSection === "education" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Education Details</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">3 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4">
                      {educationList.map((edu, idx) => (
                        <div key={idx} className="p-3 border rounded bg-default-50/30 space-y-3 relative text-xs">
                          <button
                            type="button"
                            onClick={() => setEducationList((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute right-2 top-2 p-1 hover:bg-default-100 rounded text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">School Name</label>
                              <input type="text" value={edu.schoolName} onChange={(e) => {
                                const copy = [...educationList];
                                copy[idx].schoolName = e.target.value;
                                setEducationList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Degree</label>
                              <input type="text" value={edu.degree} onChange={(e) => {
                                const copy = [...educationList];
                                copy[idx].degree = e.target.value;
                                setEducationList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Year Completed</label>
                              <input type="text" value={edu.yearCompleted} onChange={(e) => {
                                const copy = [...educationList];
                                copy[idx].yearCompleted = e.target.value;
                                setEducationList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => setEducationList((prev) => [...prev, { schoolName: "", degree: "", yearCompleted: "", major: "", gpa: "", country: "United States", state: "", city: "", higherEducation: true }])}
                        className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline pt-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Education
                      </button>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setActiveSection("documents")} className="text-xs">
                        Back
                      </Button>
                      <Button type="button" onClick={() => setActiveSection("certifications")} className="bg-primary text-white text-xs">
                        Save and Continue
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION: CERTIFICATIONS */}
                {activeSection === "certifications" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Certifications</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">4 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4">
                      {certificationsList.map((cert, idx) => (
                        <div key={idx} className="p-3 border rounded bg-default-50/30 space-y-3 relative text-xs">
                          <button
                            type="button"
                            onClick={() => setCertificationsList((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute right-2 top-2 p-1 hover:bg-default-100 rounded text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Certification Name</label>
                              <input type="text" value={cert.certification} onChange={(e) => {
                                const copy = [...certificationsList];
                                copy[idx].certification = e.target.value;
                                setCertificationsList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Year Completed</label>
                              <input type="text" value={cert.yearCompleted} onChange={(e) => {
                                const copy = [...certificationsList];
                                copy[idx].yearCompleted = e.target.value;
                                setCertificationsList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => setCertificationsList((prev) => [...prev, { certification: "", yearCompleted: "", comments: "" }])}
                        className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline pt-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Certification
                      </button>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setActiveSection("education")} className="text-xs">
                        Back
                      </Button>
                      <Button type="button" onClick={() => setActiveSection("languages")} className="bg-primary text-white text-xs">
                        Save and Continue
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION: LANGUAGES */}
                {activeSection === "languages" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Languages</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">5 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4">
                      {languagesList.map((lang, idx) => (
                        <div key={idx} className="p-3 border rounded bg-default-50/30 space-y-3 relative text-xs">
                          <button
                            type="button"
                            onClick={() => setLanguagesList((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute right-2 top-2 p-1 hover:bg-default-100 rounded text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Language</label>
                              <input type="text" value={lang.language} onChange={(e) => {
                                const copy = [...languagesList];
                                copy[idx].language = e.target.value;
                                setLanguagesList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Proficiency</label>
                              <select value={lang.proficiency} onChange={(e) => {
                                const copy = [...languagesList];
                                copy[idx].proficiency = e.target.value;
                                setLanguagesList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none">
                                <option value="Professional">Professional</option>
                                <option value="Native">Native</option>
                                <option value="Conversational">Conversational</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => setLanguagesList((prev) => [...prev, { language: "", proficiency: "Professional" }])}
                        className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline pt-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Language
                      </button>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setActiveSection("certifications")} className="text-xs">
                        Back
                      </Button>
                      <Button type="button" onClick={() => setActiveSection("work")} className="bg-primary text-white text-xs">
                        Save and Continue
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION: WORK EXPERIENCE */}
                {activeSection === "work" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Work Experience Timeline</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">6 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4">
                      {workExperienceList.map((exp, idx) => (
                        <div key={idx} className="p-3 border rounded bg-default-50/30 space-y-3 relative text-xs">
                          <button
                            type="button"
                            onClick={() => setWorkExperienceList((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute right-2 top-2 p-1 hover:bg-default-100 rounded text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Company Name</label>
                              <input type="text" value={exp.companyName} onChange={(e) => {
                                const copy = [...workExperienceList];
                                copy[idx].companyName = e.target.value;
                                setWorkExperienceList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                            <div className="space-y-1">
                              <label className="font-semibold text-default-700">Designation</label>
                              <input type="text" value={exp.designation} onChange={(e) => {
                                const copy = [...workExperienceList];
                                copy[idx].designation = e.target.value;
                                setWorkExperienceList(copy);
                              }} className="w-full bg-background border rounded px-2.5 py-1.5 outline-none" />
                            </div>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => setWorkExperienceList((prev) => [...prev, { companyName: "", designation: "", startDate: "", endDate: "", currentCompany: false, description: "" }])}
                        className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline pt-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Work Experience
                      </button>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setActiveSection("languages")} className="text-xs">
                        Back
                      </Button>
                      <Button type="button" onClick={() => setActiveSection("employer")} className="bg-primary text-white text-xs">
                        Save and Continue
                      </Button>
                    </div>
                  </div>
                )}

                {/* SECTION: EMPLOYER DETAILS */}
                {activeSection === "employer" && (
                  <div className="bg-card border rounded shadow-sm overflow-hidden">
                    <div className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between">
                      <h2 className="text-xs font-bold text-default-850 uppercase tracking-wide">Employer Details</h2>
                      <Badge className="bg-blue-100 text-blue-800 scale-90 border-none font-bold">7 of 7</Badge>
                    </div>

                    <div className="p-4 space-y-4 text-xs">
                      {/* Employer Mode selection */}
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer font-bold">
                          <input
                            type="radio"
                            name="employerMode"
                            checked={employerMode === "new"}
                            onChange={() => setEmployerMode("new")}
                            className="h-3.5 w-3.5 accent-primary"
                          />
                          <span>New Employer Contact</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-bold">
                          <input
                            type="radio"
                            name="employerMode"
                            checked={employerMode === "existing"}
                            onChange={() => setEmployerMode("existing")}
                            className="h-3.5 w-3.5 accent-primary"
                          />
                          <span>Add from Existing Vendor Contacts</span>
                        </label>
                      </div>

                      {employerMode === "existing" && (
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Select Vendor Contact Record</label>
                          <select
                            value={employerDetails.vendorContact}
                            onChange={(e) => {
                              const selected = e.target.value;
                              if (selected === "Arijit") {
                                setEmployerDetails({
                                  vendorContact: "Arijit",
                                  firstName: "Arijit",
                                  lastName: "Kar",
                                  employerName: "Zen & Art Consulting",
                                  officeNumber: "732-455-8912",
                                  emailId: "arijit@zenart.com",
                                  mobile: "732-901-2290",
                                  extension: "102",
                                  status: "Active"
                                });
                              }
                            }}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          >
                            <option value="Select Contact">-- Select Contact --</option>
                            <option value="Arijit">Arijit Kar (Zen & Art Consulting)</option>
                          </select>
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">First Name</label>
                          <input
                            type="text"
                            value={employerDetails.firstName}
                            onChange={(e) => setEmployerDetails({ ...employerDetails, firstName: e.target.value })}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Last Name</label>
                          <input
                            type="text"
                            value={employerDetails.lastName}
                            onChange={(e) => setEmployerDetails({ ...employerDetails, lastName: e.target.value })}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Employer/Vendor Name</label>
                          <input
                            type="text"
                            value={employerDetails.employerName}
                            onChange={(e) => setEmployerDetails({ ...employerDetails, employerName: e.target.value })}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Office Number</label>
                          <input
                            type="text"
                            value={employerDetails.officeNumber}
                            onChange={(e) => setEmployerDetails({ ...employerDetails, officeNumber: e.target.value })}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Email ID</label>
                          <input
                            type="email"
                            value={employerDetails.emailId}
                            onChange={(e) => setEmployerDetails({ ...employerDetails, emailId: e.target.value })}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-default-700">Mobile Number</label>
                          <input
                            type="text"
                            value={employerDetails.mobile}
                            onChange={(e) => setEmployerDetails({ ...employerDetails, mobile: e.target.value })}
                            className="w-full bg-background border rounded px-2.5 py-1.5 outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-default-50 border-t p-3 flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setActiveSection("work")} className="text-xs">
                        Back
                      </Button>
                      <Button type="submit" className="bg-primary text-white text-xs px-6">
                        Save and Submit
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
