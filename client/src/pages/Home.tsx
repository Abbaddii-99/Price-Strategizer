import { useState } from "react";
import { useProjects, useCreateProject } from "@/hooks/use-projects";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Plus, ChevronRight, TrendingUp, DollarSign, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertProjectSchema } from "@shared/schema";

const createProjectSchema = insertProjectSchema;
type CreateProjectFormValues = z.infer<typeof createProjectSchema>;

export default function Home() {
  const { data: projects, isLoading } = useProjects();
  const { mutate: createProject, isPending } = useCreateProject();
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  const form = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      currency: "USD",
      language: "en"
    },
  });

  const onSubmit = (data: CreateProjectFormValues) => {
    createProject(data, {
      onSuccess: (newProject) => {
        setOpen(false);
        setLocation(`/project/${newProject.id}`);
      },
    });
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 p-6 md:p-12 font-sans" dir="auto">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-500 pb-2">
              Pricing Assistant
            </h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
              From raw idea to profitable pricing strategy. Calculate costs, estimate value, and test the market.
            </p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all text-lg px-8 py-6 rounded-2xl">
                <Plus className="w-6 h-6 mr-2 rtl:ml-2 rtl:mr-0" />
                Start New Project
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-center">Create New Project</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Super SaaS App" className="rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brief Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="What problem does it solve?" className="rounded-xl resize-none" rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="USD">USD ($)</SelectItem>
                              <SelectItem value="EGP">EGP (ج.م)</SelectItem>
                              <SelectItem value="EUR">EUR (€)</SelectItem>
                              <SelectItem value="SAR">SAR (ر.س)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Language</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl">
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="ar">العربية</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" className="w-full py-6 text-lg rounded-xl" disabled={isPending}>
                    {isPending ? "Creating..." : "Create Project"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Empty State or Grid */}
        {projects?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-muted-foreground/20">
            <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Lightbulb className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-foreground">No projects yet</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              Start by creating your first project to calculate costs and estimate value.
            </p>
          </div>
        ) : (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {projects?.map((project) => (
              <motion.div variants={item} key={project.id}>
                <Link href={`/project/${project.id}`} className="block h-full">
                  <Card className="h-full hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/50 bg-white/80 backdrop-blur-sm group cursor-pointer rounded-2xl overflow-hidden">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 rounded-xl bg-blue-100/50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          {project.currency === 'USD' ? <DollarSign className="w-6 h-6" /> : <span className="font-bold text-lg">{project.currency}</span>}
                        </div>
                        <span className="px-3 py-1 rounded-full bg-muted text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          {project.language === 'ar' ? 'العربية' : 'English'}
                        </span>
                      </div>
                      <CardTitle className="text-xl group-hover:text-blue-600 transition-colors line-clamp-1">
                        {project.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 mt-2 text-sm">
                        {project.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="pt-4 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                        <span>View Strategy</span>
                        <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
