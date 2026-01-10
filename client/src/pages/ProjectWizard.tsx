import { useEffect, useState } from "react";
import { useProject, useCreateCost, useDeleteCost, useUpsertPricingStrategy, useGenerateValue, useCreateMarketTest, useCreatePackage, useDeletePackage } from "@/hooks/use-projects";
import { useRoute, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { WizardStep } from "@/components/WizardStep";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2, ArrowRight, ArrowLeft, BrainCircuit, CheckCircle2, AlertTriangle, TrendingUp, Package as PackageIcon } from "lucide-react";
import { CurrencyFormatter } from "@/components/CurrencyFormatter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export default function ProjectWizard() {
  const [, params] = useRoute("/project/:id");
  const projectId = params ? parseInt(params.id) : 0;
  const { data: project, isLoading } = useProject(projectId);
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const { toast } = useToast();

  // Redirect if invalid ID
  useEffect(() => {
    if (!isLoading && !project) {
      setLocation("/");
    }
  }, [project, isLoading, setLocation]);

  if (isLoading || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const isRTL = project.language === 'ar';
  const dir = isRTL ? 'rtl' : 'ltr';

  const steps = [
    { id: 1, title: isRTL ? "الفكرة" : "Idea" },
    { id: 2, title: isRTL ? "التكاليف" : "Costs" },
    { id: 3, title: isRTL ? "أقل سعر" : "Min Price" },
    { id: 4, title: isRTL ? "القيمة المقدرة" : "Value Est." },
    { id: 5, title: isRTL ? "السعر المبدئي" : "Initial Price" },
    { id: 6, title: isRTL ? "اختبار السوق" : "Market Test" },
    { id: 7, title: isRTL ? "الباقات" : "Packages" },
    { id: 8, title: isRTL ? "استراتيجية النمو" : "Growth" },
  ];

  const handleNext = () => {
    if (currentStep < steps.length) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20 font-sans" dir={dir}>
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              {isRTL ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
            </Button>
            <h1 className="font-bold text-lg hidden md:block">{project.name}</h1>
          </div>
          <div className="flex items-center gap-2">
             <div className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
               {project.currency}
             </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress Stepper */}
        <div className="mb-8 overflow-x-auto pb-4 hide-scrollbar">
          <div className="flex items-center justify-between min-w-[800px]">
            {steps.map((step) => (
              <div key={step.id} className="relative">
                <WizardStep
                  isActive={currentStep === step.id}
                  isCompleted={currentStep > step.id}
                  title={step.title}
                  stepNumber={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  language={project.language}
                />
                {step.id !== steps.length && (
                  <div className={cn(
                    "absolute top-4 w-[calc(100%-2rem)] h-[2px] -z-10",
                    isRTL ? "right-8" : "left-8",
                    currentStep > step.id ? "bg-primary" : "bg-border"
                  )} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="max-w-4xl mx-auto"
        >
          {currentStep === 1 && <IdeaStep project={project} isRTL={isRTL} />}
          {currentStep === 2 && <CostsStep project={project} isRTL={isRTL} />}
          {currentStep === 3 && <MinPriceStep project={project} isRTL={isRTL} />}
          {currentStep === 4 && <ValueStep project={project} isRTL={isRTL} />}
          {currentStep === 5 && <InitialPriceStep project={project} isRTL={isRTL} />}
          {currentStep === 6 && <MarketTestStep project={project} isRTL={isRTL} />}
          {currentStep === 7 && <PackagesStep project={project} isRTL={isRTL} />}
          {currentStep === 8 && <GrowthStep project={project} isRTL={isRTL} />}
        </motion.div>

        {/* Navigation Buttons */}
        <div className="max-w-4xl mx-auto mt-8 flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="w-32"
          >
            {isRTL ? "السابق" : "Back"}
          </Button>
          <Button
            onClick={handleNext}
            disabled={currentStep === steps.length}
            className="w-32"
          >
            {isRTL ? "التالي" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// === STEP COMPONENTS ===

function IdeaStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  return (
    <Card className="shadow-lg border-border/50">
      <CardHeader>
        <CardTitle className="text-2xl text-primary">{isRTL ? "تفاصيل المشروع" : "Project Details"}</CardTitle>
        <CardDescription>{isRTL ? "مراجعة المعلومات الأساسية لمشروعك" : "Review the basic information about your project"}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-2">
          <Label>{isRTL ? "اسم المشروع" : "Project Name"}</Label>
          <div className="p-3 bg-muted/50 rounded-xl border border-border text-lg font-medium">
            {project.name}
          </div>
        </div>
        <div className="grid gap-2">
          <Label>{isRTL ? "الوصف" : "Description"}</Label>
          <div className="p-3 bg-muted/50 rounded-xl border border-border min-h-[100px]">
            {project.description}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
           <div className="grid gap-2">
            <Label>{isRTL ? "العملة" : "Currency"}</Label>
            <div className="p-3 bg-muted/50 rounded-xl border border-border font-mono">
              {project.currency}
            </div>
          </div>
          <div className="grid gap-2">
            <Label>{isRTL ? "اللغة" : "Language"}</Label>
            <div className="p-3 bg-muted/50 rounded-xl border border-border">
              {project.language === 'ar' ? "العربية" : "English"}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CostsStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: addCost } = useCreateCost();
  const { mutate: deleteCost } = useDeleteCost();
  const [newCost, setNewCost] = useState({ name: "", amount: "", type: "development", frequency: "one_time" });

  const handleAdd = () => {
    if (!newCost.name || !newCost.amount) return;
    addCost({
      projectId: project.id,
      name: newCost.name,
      amount: parseFloat(newCost.amount),
      type: newCost.type,
      frequency: newCost.frequency,
      description: ""
    }, {
      onSuccess: () => setNewCost({ name: "", amount: "", type: "development", frequency: "one_time" })
    });
  };

  const totalOneTime = project.costs?.filter((c: any) => c.frequency === 'one_time').reduce((acc: number, c: any) => acc + Number(c.amount), 0) || 0;
  const totalMonthly = project.costs?.filter((c: any) => c.frequency === 'monthly').reduce((acc: number, c: any) => acc + Number(c.amount), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-blue-50/50 border-blue-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium text-blue-700">{isRTL ? "إجمالي التكاليف (مرة واحدة)" : "Total One-Time Costs"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">
              <CurrencyFormatter amount={totalOneTime} currency={project.currency} language={project.language} />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-purple-50/50 border-purple-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium text-purple-700">{isRTL ? "إجمالي التكاليف (شهرياً)" : "Total Monthly Costs"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">
              <CurrencyFormatter amount={totalMonthly} currency={project.currency} language={project.language} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? "إضافة تكلفة جديدة" : "Add New Cost"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-2">
              <Label>{isRTL ? "البند" : "Item Name"}</Label>
              <Input 
                value={newCost.name} 
                onChange={(e) => setNewCost({...newCost, name: e.target.value})} 
                placeholder={isRTL ? "مثال: استضافة السيرفر" : "e.g. Server Hosting"} 
              />
            </div>
            <div>
              <Label>{isRTL ? "التكلفة" : "Amount"}</Label>
              <Input 
                type="number" 
                value={newCost.amount} 
                onChange={(e) => setNewCost({...newCost, amount: e.target.value})} 
                placeholder="0.00" 
              />
            </div>
            <div>
              <Label>{isRTL ? "التكرار" : "Frequency"}</Label>
              <Select value={newCost.frequency} onValueChange={(v) => setNewCost({...newCost, frequency: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="one_time">{isRTL ? "مرة واحدة" : "One Time"}</SelectItem>
                  <SelectItem value="monthly">{isRTL ? "شهرياً" : "Monthly"}</SelectItem>
                  <SelectItem value="yearly">{isRTL ? "سنوياً" : "Yearly"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} className="w-full">
              <Plus className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" /> {isRTL ? "إضافة" : "Add"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? "قائمة التكاليف" : "Cost Breakdown"}</CardTitle>
        </CardHeader>
        <CardContent>
          {project.costs?.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">{isRTL ? "لا توجد تكاليف مسجلة بعد" : "No costs recorded yet."}</p>
          ) : (
            <div className="space-y-2">
              {project.costs?.map((cost: any) => (
                <div key={cost.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors">
                  <div>
                    <div className="font-medium">{cost.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{cost.type.replace('_', ' ')} • {cost.frequency.replace('_', ' ')}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold font-mono">
                      <CurrencyFormatter amount={cost.amount} currency={project.currency} language={project.language} />
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => deleteCost({ id: cost.id, projectId: project.id })} className="text-destructive hover:text-destructive/90 hover:bg-destructive/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MinPriceStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: saveStrategy } = useUpsertPricingStrategy();
  const [margin, setMargin] = useState(project.pricingStrategy?.marginPercentage || 20);

  const totalOneTime = project.costs?.filter((c: any) => c.frequency === 'one_time').reduce((acc: number, c: any) => acc + Number(c.amount), 0) || 0;
  const totalMonthly = project.costs?.filter((c: any) => c.frequency === 'monthly').reduce((acc: number, c: any) => acc + Number(c.amount), 0) || 0;
  const yearly = project.costs?.filter((c: any) => c.frequency === 'yearly').reduce((acc: number, c: any) => acc + Number(c.amount), 0) || 0;

  // Formula: (Monthly + (Yearly/12) + (OneTime/12 for first year amortization)) * (1 + Margin)
  // Simplified for MVP: Monthly cost base + amortization
  const monthlyBaseCost = totalMonthly + (yearly / 12) + (totalOneTime / 12);
  const minPrice = monthlyBaseCost * (1 + (margin / 100));

  const handleSave = () => {
    saveStrategy({
      projectId: project.id,
      marginPercentage: margin,
      minPrice: minPrice,
      estimatedValue: project.pricingStrategy?.estimatedValue,
      initialPrice: project.pricingStrategy?.initialPrice,
      growthStrategy: project.pricingStrategy?.growthStrategy
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-slate-900 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-blue-300">{isRTL ? "أقل سعر مقترح (شهرياً)" : "Minimum Viable Price (Monthly)"}</CardTitle>
          <CardDescription className="text-slate-400">
            {isRTL ? "بناءً على التكاليف وهامش الربح المستهدف" : "Based on your costs and target margin"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-5xl font-bold tracking-tight">
            <CurrencyFormatter amount={minPrice} currency={project.currency} language={project.language} />
          </div>
          <div className="mt-4 text-sm text-slate-400">
            {isRTL ? "التكلفة الشهرية الأساسية:" : "Base Monthly Cost:"} <CurrencyFormatter amount={monthlyBaseCost} currency={project.currency} language={project.language} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? "إعدادات الربحية" : "Profitability Settings"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between">
              <Label className="text-lg">{isRTL ? "هامش الربح المستهدف" : "Target Margin"}</Label>
              <span className="font-bold text-xl text-primary">{margin}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="200" 
              step="5"
              value={margin} 
              onChange={(e) => setMargin(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0% ({isRTL ? "سعر التكلفة" : "Break Even"})</span>
              <span>200% ({isRTL ? "ربح مرتفع" : "High Profit"})</span>
            </div>
          </div>
          <Button onClick={handleSave} className="w-full h-12 text-lg">
            {isRTL ? "حفظ التغييرات" : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ValueStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: generate, isPending } = useGenerateValue();
  const { mutate: saveStrategy } = useUpsertPricingStrategy();
  const [valueProp, setValueProp] = useState(project.pricingStrategy?.estimatedValue || "");

  const handleGenerate = () => {
    generate({
      projectDescription: project.description,
      costs: project.costs
    }, {
      onSuccess: (data) => {
        const text = `${data.estimatedValue}\n\nStrategy: ${data.suggestedGrowthStrategy}\nReasoning: ${data.reasoning}`;
        setValueProp(text);
        // Auto save
        saveStrategy({
          projectId: project.id,
          estimatedValue: text,
          minPrice: project.pricingStrategy?.minPrice,
          marginPercentage: project.pricingStrategy?.marginPercentage,
        });
      }
    });
  };

  const handleSave = () => {
    saveStrategy({
      projectId: project.id,
      estimatedValue: valueProp,
      // preserve other fields
      minPrice: project.pricingStrategy?.minPrice,
      marginPercentage: project.pricingStrategy?.marginPercentage,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-blue-200 bg-blue-50/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-100 rounded-full text-blue-600">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">{isRTL ? "مساعد الذكاء الاصطناعي" : "AI Valuation Assistant"}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {isRTL 
                  ? "دع الذكاء الاصطناعي يحلل فكرتك وتكاليفك لاقتراح استراتيجية تسعير مناسبة." 
                  : "Let AI analyze your project description and costs to suggest a pricing strategy and value proposition."}
              </p>
              <Button onClick={handleGenerate} disabled={isPending} className="bg-blue-600 hover:bg-blue-700">
                {isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin rtl:ml-2 rtl:mr-0" /> {isRTL ? "جاري التحليل..." : "Analyzing..."}</>
                ) : (
                  <>{isRTL ? "توليد التقرير" : "Generate Report"}</>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <Label>{isRTL ? "القيمة المقدرة واستراتيجية التسعير" : "Estimated Value & Pricing Strategy"}</Label>
        <Textarea 
          value={valueProp} 
          onChange={(e) => setValueProp(e.target.value)} 
          className="min-h-[300px] font-sans text-lg leading-relaxed p-6 rounded-xl shadow-inner bg-background"
          placeholder={isRTL ? "سيظهر التقرير هنا..." : "Report will appear here..."}
        />
      </div>
      <Button onClick={handleSave} className="w-full">
        {isRTL ? "حفظ التقرير" : "Save Report"}
      </Button>
    </div>
  );
}

function InitialPriceStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: saveStrategy } = useUpsertPricingStrategy();
  const [price, setPrice] = useState(project.pricingStrategy?.initialPrice || "");

  const minPrice = Number(project.pricingStrategy?.minPrice) || 0;
  const currentPrice = Number(price);
  const isTooLow = currentPrice > 0 && currentPrice < minPrice;

  const handleSave = () => {
    saveStrategy({
      projectId: project.id,
      initialPrice: parseFloat(price),
      // preserve
      minPrice: project.pricingStrategy?.minPrice,
      marginPercentage: project.pricingStrategy?.marginPercentage,
      estimatedValue: project.pricingStrategy?.estimatedValue,
    });
  };

  return (
    <div className="space-y-8 max-w-xl mx-auto text-center">
      <div>
        <h2 className="text-3xl font-bold mb-2">{isRTL ? "تحديد السعر المبدئي" : "Set Your Initial Price"}</h2>
        <p className="text-muted-foreground">{isRTL ? "كم سيدفع العميل مقابل خدمتك شهرياً؟" : "How much will a customer pay monthly?"}</p>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <span className="text-2xl font-bold text-muted-foreground">
             {/* Currency Symbol Logic could be enhanced */}
             {project.currency === 'USD' ? '$' : ''}
          </span>
        </div>
        <Input 
          type="number" 
          value={price} 
          onChange={(e) => setPrice(e.target.value)}
          className="h-24 text-5xl font-bold text-center rounded-2xl shadow-lg border-2 focus:border-primary"
          placeholder="0.00"
        />
        {project.currency !== 'USD' && (
           <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
             <span className="text-xl font-bold text-muted-foreground">{project.currency}</span>
           </div>
        )}
      </div>

      <AnimatePresence>
        {isTooLow && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-200 flex items-center justify-center gap-2"
          >
            <AlertTriangle className="w-5 h-5" />
            <p className="font-medium">
              {isRTL 
                ? `تنبيه: هذا السعر أقل من الحد الأدنى المقترح (` 
                : `Warning: This is below your calculated minimum of `}
              <CurrencyFormatter amount={minPrice} currency={project.currency} language={project.language} />
              {isRTL ? ")" : ""}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground bg-white p-4 rounded-xl border">
        <div>
          <span className="block mb-1">{isRTL ? "أقل سعر مقترح" : "Calculated Min"}</span>
          <span className="font-bold text-foreground text-lg">
             <CurrencyFormatter amount={minPrice} currency={project.currency} language={project.language} />
          </span>
        </div>
        <div>
          <span className="block mb-1">{isRTL ? "هامش الربح المتوقع" : "Projected Margin"}</span>
          <span className={cn("font-bold text-lg", isTooLow ? "text-red-500" : "text-green-500")}>
            {currentPrice > 0 ? Math.round(((currentPrice - (minPrice / (1 + (project.pricingStrategy?.marginPercentage/100 || 0.2)))) / currentPrice) * 100) : 0}%
          </span>
        </div>
      </div>

      <Button size="lg" className="w-full text-lg h-14" onClick={handleSave}>
        {isRTL ? "تأكيد السعر" : "Confirm Price"}
      </Button>
    </div>
  );
}

function MarketTestStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: addTest } = useCreateMarketTest();
  const [newTest, setNewTest] = useState({ price: "", sales: "", score: "" });

  const handleAdd = () => {
    if (!newTest.price) return;
    addTest({
      projectId: project.id,
      pricePoint: parseFloat(newTest.price),
      salesCount: parseInt(newTest.sales) || 0,
      feedbackScore: parseInt(newTest.score) || 5,
      feedbackNotes: ""
    }, {
      onSuccess: () => setNewTest({ price: "", sales: "", score: "" })
    });
  };

  const chartData = project.marketTests?.map((t: any) => ({
    price: Number(t.pricePoint),
    sales: t.salesCount
  })).sort((a: any, b: any) => a.price - b.price);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{isRTL ? "تسجيل نتائج اختبار" : "Log Test Result"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{isRTL ? "السعر المجرب" : "Price Point"}</Label>
                  <Input type="number" value={newTest.price} onChange={e => setNewTest({...newTest, price: e.target.value})} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? "عدد المبيعات" : "Sales Count"}</Label>
                  <Input type="number" value={newTest.sales} onChange={e => setNewTest({...newTest, sales: e.target.value})} placeholder="0" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? "تقييم رد الفعل (1-10)" : "Feedback Score (1-10)"}</Label>
                <Input type="number" min="1" max="10" value={newTest.score} onChange={e => setNewTest({...newTest, score: e.target.value})} placeholder="5" />
              </div>
              <Button onClick={handleAdd} className="w-full">
                {isRTL ? "تسجيل النتيجة" : "Log Result"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{isRTL ? "سجل الاختبارات" : "History"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {project.marketTests?.map((test: any) => (
                  <div key={test.id} className="flex justify-between items-center p-3 border rounded-lg bg-background">
                    <div>
                      <div className="font-bold">
                        <CurrencyFormatter amount={test.pricePoint} currency={project.currency} language={project.language} />
                      </div>
                      <div className="text-xs text-muted-foreground">{new Date(test.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">{test.salesCount} {isRTL ? "مبيعات" : "Sales"}</div>
                      <div className="text-xs">Score: {test.feedbackScore}/10</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle>{isRTL ? "منحنى الطلب" : "Demand Curve"}</CardTitle>
            <CardDescription>{isRTL ? "العلاقة بين السعر والمبيعات" : "Price vs Sales Volume"}</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-0">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={chartData}>
                 <CartesianGrid strokeDasharray="3 3" />
                 <XAxis dataKey="price" />
                 <YAxis />
                 <Tooltip formatter={(value) => [value, isRTL ? "مبيعات" : "Sales"]} labelFormatter={(label) => `${isRTL ? "السعر" : "Price"}: ${label}`} />
                 <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 6}} />
               </LineChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PackagesStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: createPkg } = useCreatePackage();
  const { mutate: deletePkg } = useDeletePackage();
  const [newPkg, setNewPkg] = useState({ name: "", price: "", features: "" });

  const handleCreate = () => {
    if (!newPkg.name || !newPkg.price) return;
    createPkg({
      projectId: project.id,
      name: newPkg.name,
      price: parseFloat(newPkg.price),
      features: newPkg.features.split('\n').filter(f => f.trim()),
      isActive: true
    }, {
      onSuccess: () => setNewPkg({ name: "", price: "", features: "" })
    });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {project.packages?.map((pkg: any) => (
          <motion.div key={pkg.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="h-full border-t-4 border-t-primary relative group">
              <Button variant="ghost" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-destructive" onClick={() => deletePkg({id: pkg.id, projectId: project.id})}>
                <Trash2 className="w-4 h-4" />
              </Button>
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-xl">{pkg.name}</CardTitle>
                <div className="text-3xl font-bold mt-2">
                   <CurrencyFormatter amount={pkg.price} currency={project.currency} language={project.language} />
                </div>
                <CardDescription>/{isRTL ? "شهرياً" : "mo"}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mt-4">
                  {pkg.features?.map((feature: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        <Card className="border-dashed bg-muted/30 flex flex-col justify-center">
          <CardHeader>
            <CardTitle className="text-center">{isRTL ? "إضافة باقة جديدة" : "Add New Package"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input 
              placeholder={isRTL ? "اسم الباقة (مثلاً: المحترف)" : "Package Name (e.g. Pro)"} 
              value={newPkg.name} 
              onChange={e => setNewPkg({...newPkg, name: e.target.value})} 
            />
            <Input 
              type="number" 
              placeholder={isRTL ? "السعر" : "Price"} 
              value={newPkg.price} 
              onChange={e => setNewPkg({...newPkg, price: e.target.value})} 
            />
            <Textarea 
              placeholder={isRTL ? "المميزات (ميزة في كل سطر)" : "Features (one per line)"} 
              value={newPkg.features} 
              onChange={e => setNewPkg({...newPkg, features: e.target.value})} 
              rows={4}
            />
            <Button className="w-full" onClick={handleCreate}>
              <Plus className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" /> {isRTL ? "إضافة الباقة" : "Create Package"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function GrowthStep({ project, isRTL }: { project: any, isRTL: boolean }) {
  const { mutate: saveStrategy } = useUpsertPricingStrategy();
  const [strategy, setStrategy] = useState(project.pricingStrategy?.growthStrategy || "penetration");

  const strategies = [
    {
      id: "penetration",
      title: isRTL ? "اختراق السوق" : "Market Penetration",
      desc: isRTL ? "ابدأ بسعر منخفض لكسب أكبر عدد من العملاء، ثم ارفع السعر تدريجياً." : "Start low to capture maximum market share quickly, then gradually raise prices.",
      icon: TrendingUp
    },
    {
      id: "value",
      title: isRTL ? "التسعير بالقيمة" : "Value-Based Pricing",
      desc: isRTL ? "سعر مرتفع يعكس جودة الخدمة، يستهدف عملاء النخبة." : "Premium pricing reflecting high value, targeting customers less sensitive to price.",
      icon: DollarSign
    },
    {
      id: "freemium",
      title: isRTL ? "المجاني (Freemium)" : "Freemium Model",
      desc: isRTL ? "نسخة مجانية محدودة لجذب العملاء، مع الدفع مقابل المميزات الإضافية." : "Free basic tier to acquire users, charge for advanced features.",
      icon: PackageIcon
    }
  ];

  const handleSave = () => {
    saveStrategy({
      projectId: project.id,
      growthStrategy: strategy,
      // preserve
      minPrice: project.pricingStrategy?.minPrice,
      marginPercentage: project.pricingStrategy?.marginPercentage,
      estimatedValue: project.pricingStrategy?.estimatedValue,
      initialPrice: project.pricingStrategy?.initialPrice,
    });
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">{isRTL ? "اختر استراتيجية النمو" : "Choose Growth Strategy"}</h2>
        <p className="text-muted-foreground">{isRTL ? "كيف تخطط لتوسيع قاعدة عملائك؟" : "How do you plan to scale your customer base?"}</p>
      </div>

      <div className="grid gap-4">
        {strategies.map((s) => {
          const Icon = s.icon;
          const isSelected = strategy === s.id;
          return (
            <div 
              key={s.id}
              onClick={() => setStrategy(s.id)}
              className={cn(
                "p-6 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4",
                isSelected ? "border-primary bg-primary/5 shadow-lg" : "border-border hover:border-primary/50 bg-white"
              )}
            >
              <div className={cn("p-3 rounded-full shrink-0", isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className={cn("font-bold text-lg", isSelected ? "text-primary" : "text-foreground")}>{s.title}</h3>
                <p className="text-muted-foreground mt-1">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <Button size="lg" className="w-full h-14 text-lg" onClick={handleSave}>
        {isRTL ? "حفظ الاستراتيجية وإنهاء" : "Save Strategy & Finish"}
      </Button>
    </div>
  );
}
