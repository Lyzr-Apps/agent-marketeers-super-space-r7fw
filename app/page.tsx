'use client'

import React, { useState, useCallback, useEffect, useRef } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { FiPlus, FiSend, FiDownload, FiCopy, FiEdit3, FiSearch, FiImage, FiFileText, FiTrendingUp, FiCheckCircle, FiAlertCircle, FiClock, FiRefreshCw, FiChevronRight, FiX, FiMenu, FiStar, FiHash, FiTarget, FiBarChart2, FiLayers } from 'react-icons/fi'

// ============================
// TYPES
// ============================

interface BlogPost {
  title: string
  meta_description: string
  content: string
  word_count: number
  summary: string
}

interface SocialMediaPost {
  platform: string
  content: string
  hashtags: string
}

interface PrimaryKeyword {
  keyword: string
  search_volume: string
  difficulty: string
  intent: string
}

interface SecondaryKeyword {
  keyword: string
  search_volume: string
  difficulty: string
}

interface MetaRecommendations {
  title: string
  description: string
}

interface SEOAnalysis {
  primary_keywords: PrimaryKeyword[]
  secondary_keywords: SecondaryKeyword[]
  meta_recommendations: MetaRecommendations
  optimization_tips: string[]
}

interface GraphicImage {
  title: string
  description: string
  use_case: string
}

interface Graphics {
  images: GraphicImage[]
  design_notes: string
}

interface ContentData {
  blog_post: BlogPost
  social_media_posts: SocialMediaPost[]
}

interface MarketingResponse {
  campaign_summary: string
  content: ContentData
  seo_analysis: SEOAnalysis
  graphics: Graphics
  status: string
}

interface ArtifactFile {
  file_url: string
  name?: string
  format_type?: string
}

interface BriefFormData {
  topic: string
  audience: string
  contentTypes: string[]
  tone: string
  wordCount: number
}

interface Campaign {
  id: string
  title: string
  date: string
  status: 'Draft' | 'Complete'
  brief: BriefFormData
  response: MarketingResponse | null
  artifactFiles: ArtifactFile[]
}

// ============================
// CONSTANTS
// ============================

const MANAGER_AGENT_ID = '698f3a9fbfc1a00f734aa677'

const AGENTS = [
  { id: '698f3a9fbfc1a00f734aa677', name: 'Marketing Coordinator', role: 'Manager - Orchestrates workflow' },
  { id: '698f3a8606705e6c39481ba5', name: 'Content Writer', role: 'Creates blog posts & social content' },
  { id: '698f3a7606705e6c39481ba1', name: 'SEO Analyst', role: 'Keyword research & optimization' },
  { id: '698f3a7606705e6c39481ba3', name: 'Graphics Generator', role: 'Creates marketing visuals' },
]

const AUDIENCES = ['General', 'Millennials', 'Gen Z', 'Professionals', 'Parents', 'Tech Enthusiasts', 'Small Business Owners']

const GENERATION_STEPS = [
  { label: 'Writing content...', icon: FiFileText },
  { label: 'Analyzing SEO...', icon: FiSearch },
  { label: 'Generating graphics...', icon: FiImage },
]

const SAMPLE_RESPONSE: MarketingResponse = {
  campaign_summary: 'Comprehensive marketing package for "AI-Powered Productivity Tools" targeting tech enthusiasts. Includes a detailed blog post, social media content for 3 platforms, SEO keyword analysis, and marketing graphics.',
  content: {
    blog_post: {
      title: '10 AI-Powered Productivity Tools That Will Transform Your Workflow in 2025',
      meta_description: 'Discover the top AI productivity tools revolutionizing how professionals work. From smart scheduling to automated content creation, find your perfect AI assistant.',
      content: '## Introduction\n\nThe landscape of productivity tools has been fundamentally transformed by artificial intelligence. What once required hours of manual effort can now be accomplished in minutes with the right AI-powered solutions.\n\n## 1. Smart Task Management\n\nAI-driven task managers analyze your work patterns and automatically prioritize your to-do list. These tools learn from your behavior, suggesting optimal times for deep work and identifying potential bottlenecks before they become problems.\n\n## 2. Automated Content Creation\n\nFrom drafting emails to creating marketing copy, AI writing assistants have become indispensable. They understand context, maintain brand voice, and can generate first drafts that require minimal editing.\n\n## 3. Intelligent Scheduling\n\nGone are the days of back-and-forth emails to find meeting times. AI scheduling tools analyze calendars, preferences, and time zones to find the perfect slot for everyone involved.\n\n## Conclusion\n\nThe future of productivity is AI-augmented, not AI-replaced. By leveraging these tools strategically, professionals can focus on high-value creative work while letting AI handle the repetitive tasks.',
      word_count: 1250,
      summary: 'A comprehensive guide exploring the top 10 AI productivity tools for 2025, covering task management, content creation, scheduling, and more.',
    },
    social_media_posts: [
      {
        platform: 'LinkedIn',
        content: 'The future of work is here. AI productivity tools are not replacing professionals - they are amplifying what we can achieve. Here are 10 tools transforming workflows in 2025. Which ones are you already using?',
        hashtags: '#AI #Productivity #FutureOfWork #TechTools #Innovation',
      },
      {
        platform: 'Twitter/X',
        content: 'AI productivity tools are changing the game. Smart scheduling, automated content, intelligent task management - the future is now. Check out our top 10 picks for 2025.',
        hashtags: '#AITools #Productivity #Tech2025',
      },
      {
        platform: 'Instagram',
        content: 'Swipe through to discover the 10 AI tools that will supercharge your productivity in 2025. From smart task managers to AI writing assistants, these tools are game-changers for any professional.',
        hashtags: '#AIProductivity #TechTools #WorkSmarter #FutureOfWork #AIAssistant #ProductivityHacks',
      },
    ],
  },
  seo_analysis: {
    primary_keywords: [
      { keyword: 'AI productivity tools', search_volume: '12,400', difficulty: 'Medium', intent: 'Informational' },
      { keyword: 'best AI tools 2025', search_volume: '8,900', difficulty: 'High', intent: 'Commercial' },
      { keyword: 'AI workflow automation', search_volume: '5,200', difficulty: 'Low', intent: 'Informational' },
      { keyword: 'artificial intelligence productivity', search_volume: '3,800', difficulty: 'Medium', intent: 'Informational' },
    ],
    secondary_keywords: [
      { keyword: 'AI task management', search_volume: '2,100', difficulty: 'Low' },
      { keyword: 'automated content creation tools', search_volume: '1,800', difficulty: 'Medium' },
      { keyword: 'smart scheduling software', search_volume: '1,500', difficulty: 'Low' },
    ],
    meta_recommendations: {
      title: '10 Best AI Productivity Tools for 2025 | Transform Your Workflow',
      description: 'Discover top AI-powered productivity tools that automate tasks, enhance creativity, and streamline workflows. Complete guide with expert reviews and comparisons.',
    },
    optimization_tips: [
      'Include the primary keyword "AI productivity tools" in the first 100 words of the content',
      'Add alt text with relevant keywords to all images',
      'Use internal linking to related AI and productivity content',
      'Structure content with H2 and H3 headings containing secondary keywords',
      'Add a FAQ section targeting long-tail question keywords',
      'Optimize page load speed to under 3 seconds for better rankings',
    ],
  },
  graphics: {
    images: [
      { title: 'Hero Banner - AI Productivity Suite', description: 'A sleek, modern hero image featuring interconnected AI tool icons with a gradient background', use_case: 'Blog header & social sharing' },
      { title: 'Infographic - Top 10 Tools Comparison', description: 'Visual comparison chart of all 10 AI tools with feature ratings and pricing tiers', use_case: 'Blog embed & Pinterest' },
    ],
    design_notes: 'All graphics follow the brand color palette with emphasis on modern, clean aesthetics. Using gradient overlays and minimalist iconography to convey technology and innovation.',
  },
  status: 'complete',
}

const SAMPLE_ARTIFACTS: ArtifactFile[] = [
  { file_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop', name: 'hero-banner.png', format_type: 'image/png' },
  { file_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop', name: 'infographic.png', format_type: 'image/png' },
]

// ============================
// HELPERS
// ============================

function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function parseAgentResponse(result: AIAgentResponse): { parsed: MarketingResponse | null; artifactFiles: ArtifactFile[] } {
  let parsed: any = null

  if (result?.response?.result) {
    parsed = result.response.result
  }

  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      // Not JSON
    }
  }

  if (parsed?.result && typeof parsed.result === 'object') {
    parsed = parsed.result
  }

  const moduleOutputs = result?.module_outputs
  const artifactFiles: ArtifactFile[] = Array.isArray(moduleOutputs?.artifact_files) ? moduleOutputs.artifact_files : []

  return { parsed, artifactFiles }
}

function getDifficultyColor(difficulty: string): string {
  const d = (difficulty ?? '').toLowerCase()
  if (d === 'low') return 'bg-green-100 text-green-700 border-green-200'
  if (d === 'high') return 'bg-red-100 text-red-700 border-red-200'
  return 'bg-yellow-100 text-yellow-700 border-yellow-200'
}

function getPlatformColor(platform: string): string {
  const p = (platform ?? '').toLowerCase()
  if (p.includes('linkedin')) return 'bg-blue-100 text-blue-700'
  if (p.includes('twitter') || p.includes('x')) return 'bg-sky-100 text-sky-700'
  if (p.includes('instagram')) return 'bg-pink-100 text-pink-700'
  if (p.includes('facebook')) return 'bg-indigo-100 text-indigo-700'
  return 'bg-muted text-muted-foreground'
}

// ============================
// INLINE COMPONENTS
// ============================

function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`backdrop-blur-[16px] bg-white/75 border border-white/20 shadow-sm rounded-[0.875rem] ${className ?? ''}`}>
      {children}
    </div>
  )
}

function StepIndicator({ steps, currentStep, isActive }: { steps: typeof GENERATION_STEPS; currentStep: number; isActive: boolean }) {
  if (!isActive) return null
  return (
    <div className="space-y-3 py-4">
      {steps.map((step, i) => {
        const Icon = step.icon
        const isDone = i < currentStep
        const isCurrent = i === currentStep
        return (
          <div key={i} className={`flex items-center gap-3 transition-all duration-300 ${isCurrent ? 'opacity-100' : isDone ? 'opacity-60' : 'opacity-30'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isDone ? 'bg-green-100 text-green-600' : isCurrent ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
              {isDone ? <FiCheckCircle className="w-4 h-4" /> : <Icon className={`w-4 h-4 ${isCurrent ? 'animate-pulse' : ''}`} />}
            </div>
            <span className={`text-sm ${isCurrent ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{step.label}</span>
            {isCurrent && <div className="ml-auto"><FiRefreshCw className="w-3.5 h-3.5 animate-spin text-primary" /></div>}
          </div>
        )
      })}
    </div>
  )
}

function EmptyResults() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-20 px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        <FiLayers className="w-7 h-7 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Create Your First Campaign</h3>
      <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">Fill in the campaign brief and click Generate to create a complete marketing package with content, SEO analysis, and graphics.</p>
    </div>
  )
}

function ContentTab({ data, response }: { data: MarketingResponse; response: MarketingResponse }) {
  const blogPost = data?.content?.blog_post
  const socialPosts = Array.isArray(data?.content?.social_media_posts) ? data.content.social_media_posts : []

  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="space-y-6 pr-4 pb-6">
        {/* Campaign Summary */}
        {data?.campaign_summary && (
          <GlassCard className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <FiStar className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Campaign Summary</p>
                <p className="text-sm text-foreground leading-relaxed">{data.campaign_summary}</p>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Blog Post */}
        {blogPost && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <FiFileText className="w-4 h-4" /> Blog Post
              </h3>
              {(blogPost?.word_count ?? 0) > 0 && (
                <Badge variant="secondary" className="text-xs">{blogPost.word_count} words</Badge>
              )}
            </div>
            <GlassCard className="p-5">
              <h2 className="text-xl font-bold text-foreground mb-2">{blogPost?.title ?? 'Untitled'}</h2>
              {blogPost?.meta_description && (
                <p className="text-sm text-muted-foreground italic mb-4 pb-4 border-b border-border">{blogPost.meta_description}</p>
              )}
              {blogPost?.summary && (
                <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <p className="text-xs font-medium text-primary mb-1">Summary</p>
                  <p className="text-sm text-foreground">{blogPost.summary}</p>
                </div>
              )}
              <div className="text-foreground">{renderMarkdown(blogPost?.content ?? '')}</div>
            </GlassCard>
          </div>
        )}

        {/* Social Media Posts */}
        {socialPosts.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <FiHash className="w-4 h-4" /> Social Media Posts
            </h3>
            <div className="grid gap-3">
              {socialPosts.map((post, i) => (
                <GlassCard key={i} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Badge className={`text-xs ${getPlatformColor(post?.platform ?? '')}`}>{post?.platform ?? 'Unknown'}</Badge>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => { if (post?.content) navigator.clipboard.writeText(post.content) }}>
                      <FiCopy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <p className="text-sm text-foreground mb-3 leading-relaxed">{post?.content ?? ''}</p>
                  {post?.hashtags && (
                    <p className="text-xs text-primary font-medium">{post.hashtags}</p>
                  )}
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* Status */}
        {data?.status && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FiCheckCircle className="w-3.5 h-3.5 text-green-500" />
            <span>Status: {data.status}</span>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

function SEOTab({ data }: { data: MarketingResponse }) {
  const seo = data?.seo_analysis
  const primaryKeywords = Array.isArray(seo?.primary_keywords) ? seo.primary_keywords : []
  const secondaryKeywords = Array.isArray(seo?.secondary_keywords) ? seo.secondary_keywords : []
  const tips = Array.isArray(seo?.optimization_tips) ? seo.optimization_tips : []

  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="space-y-6 pr-4 pb-6">
        {/* Primary Keywords */}
        {primaryKeywords.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <FiTarget className="w-4 h-4" /> Primary Keywords
            </h3>
            <GlassCard className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Keyword</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Volume</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Difficulty</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Intent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {primaryKeywords.map((kw, i) => (
                      <tr key={i} className="border-b border-border/50 last:border-0">
                        <td className="p-3 font-medium text-foreground">{kw?.keyword ?? ''}</td>
                        <td className="p-3 text-muted-foreground">{kw?.search_volume ?? '-'}</td>
                        <td className="p-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${getDifficultyColor(kw?.difficulty ?? '')}`}>
                            {kw?.difficulty ?? 'N/A'}
                          </span>
                        </td>
                        <td className="p-3 text-muted-foreground">{kw?.intent ?? '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Secondary Keywords */}
        {secondaryKeywords.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <FiBarChart2 className="w-4 h-4" /> Secondary Keywords
            </h3>
            <GlassCard className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Keyword</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Volume</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Difficulty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {secondaryKeywords.map((kw, i) => (
                      <tr key={i} className="border-b border-border/50 last:border-0">
                        <td className="p-3 font-medium text-foreground">{kw?.keyword ?? ''}</td>
                        <td className="p-3 text-muted-foreground">{kw?.search_volume ?? '-'}</td>
                        <td className="p-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${getDifficultyColor(kw?.difficulty ?? '')}`}>
                            {kw?.difficulty ?? 'N/A'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Meta Recommendations */}
        {seo?.meta_recommendations && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <FiEdit3 className="w-4 h-4" /> Meta Recommendations
            </h3>
            <GlassCard className="p-4 space-y-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Recommended Title Tag</p>
                <p className="text-sm text-foreground font-medium p-2 bg-muted/30 rounded-lg">{seo.meta_recommendations?.title ?? ''}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Recommended Meta Description</p>
                <p className="text-sm text-foreground p-2 bg-muted/30 rounded-lg">{seo.meta_recommendations?.description ?? ''}</p>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Optimization Tips */}
        {tips.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <FiTrendingUp className="w-4 h-4" /> Optimization Tips
            </h3>
            <GlassCard className="p-4">
              <ol className="space-y-2.5">
                {tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <FiCheckCircle className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-sm text-foreground leading-relaxed">{tip ?? ''}</span>
                  </li>
                ))}
              </ol>
            </GlassCard>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

function GraphicsTab({ data, artifactFiles }: { data: MarketingResponse; artifactFiles: ArtifactFile[] }) {
  const images = Array.isArray(data?.graphics?.images) ? data.graphics.images : []
  const files = Array.isArray(artifactFiles) ? artifactFiles : []

  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="space-y-6 pr-4 pb-6">
        {/* Generated Images */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <FiImage className="w-4 h-4" /> Generated Graphics
          </h3>
          {files.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {files.map((file, i) => {
                const imageInfo = images[i]
                return (
                  <GlassCard key={i} className="overflow-hidden group">
                    <div className="relative aspect-[3/2] bg-muted">
                      <img
                        src={file?.file_url ?? ''}
                        alt={imageInfo?.title ?? `Generated image ${i + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <a href={file?.file_url ?? '#'} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/90 rounded-full">
                          <FiDownload className="w-4 h-4 text-foreground" />
                        </a>
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium text-foreground">{imageInfo?.title ?? file?.name ?? `Image ${i + 1}`}</p>
                      {imageInfo?.description && <p className="text-xs text-muted-foreground mt-1">{imageInfo.description}</p>}
                      {imageInfo?.use_case && <Badge variant="secondary" className="text-xs mt-2">{imageInfo.use_case}</Badge>}
                    </div>
                  </GlassCard>
                )
              })}
            </div>
          ) : images.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {images.map((img, i) => (
                <GlassCard key={i} className="overflow-hidden">
                  <div className="aspect-[3/2] bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 flex items-center justify-center">
                    <div className="text-center p-4">
                      <FiImage className="w-10 h-10 text-primary/40 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">Visual placeholder</p>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-foreground">{img?.title ?? 'Untitled'}</p>
                    {img?.description && <p className="text-xs text-muted-foreground mt-1">{img.description}</p>}
                    {img?.use_case && <Badge variant="secondary" className="text-xs mt-2">{img.use_case}</Badge>}
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="p-8 text-center">
              <FiImage className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No graphics generated</p>
            </GlassCard>
          )}
        </div>

        {/* Design Notes */}
        {data?.graphics?.design_notes && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Design Notes</h3>
            <GlassCard className="p-4">
              <p className="text-sm text-foreground leading-relaxed">{data.graphics.design_notes}</p>
            </GlassCard>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// ============================
// MAIN PAGE
// ============================

export default function Page() {
  // Campaign state
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null)

  // Form state
  const [brief, setBrief] = useState<BriefFormData>({
    topic: '',
    audience: 'General',
    contentTypes: ['Blog', 'Social Media'],
    tone: 'Professional',
    wordCount: 800,
  })

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStep, setGenerationStep] = useState(0)
  const [progressValue, setProgressValue] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // UI state
  const [sampleMode, setSampleMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [resultTab, setResultTab] = useState('content')

  // Refs for intervals
  const stepIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Load campaigns from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('marketing-campaigns')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setCampaigns(parsed)
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, [])

  // Save campaigns to localStorage
  useEffect(() => {
    if (campaigns.length > 0) {
      try {
        localStorage.setItem('marketing-campaigns', JSON.stringify(campaigns))
      } catch {
        // Ignore storage errors
      }
    }
  }, [campaigns])

  const activeCampaign = campaigns.find(c => c.id === activeCampaignId) ?? null

  // Current display data - either active campaign or sample
  const displayResponse: MarketingResponse | null = sampleMode ? SAMPLE_RESPONSE : (activeCampaign?.response ?? null)
  const displayArtifacts: ArtifactFile[] = sampleMode ? SAMPLE_ARTIFACTS : (activeCampaign?.artifactFiles ?? [])

  const handleContentTypeToggle = useCallback((type: string) => {
    setBrief(prev => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(type)
        ? prev.contentTypes.filter(t => t !== type)
        : [...prev.contentTypes, type],
    }))
  }, [])

  const handleNewCampaign = useCallback(() => {
    setActiveCampaignId(null)
    setBrief({ topic: '', audience: 'General', contentTypes: ['Blog', 'Social Media'], tone: 'Professional', wordCount: 800 })
    setError(null)
    setResultTab('content')
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!brief.topic.trim()) {
      setError('Please enter a campaign topic.')
      return
    }
    setError(null)
    setIsGenerating(true)
    setGenerationStep(0)
    setProgressValue(0)
    setActiveAgentId(MANAGER_AGENT_ID)

    // Create campaign entry
    const campaignId = generateId()
    const now = new Date()
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const newCampaign: Campaign = {
      id: campaignId,
      title: brief.topic.length > 50 ? brief.topic.substring(0, 50) + '...' : brief.topic,
      date: dateStr,
      status: 'Draft',
      brief: { ...brief },
      response: null,
      artifactFiles: [],
    }
    setCampaigns(prev => [newCampaign, ...prev])
    setActiveCampaignId(campaignId)

    // Animate steps
    stepIntervalRef.current = setInterval(() => {
      setGenerationStep(prev => {
        if (prev < GENERATION_STEPS.length - 1) return prev + 1
        return prev
      })
    }, 8000)

    progressIntervalRef.current = setInterval(() => {
      setProgressValue(prev => {
        if (prev >= 90) return 90
        return prev + Math.random() * 8
      })
    }, 1200)

    try {
      const message = `Create a comprehensive marketing package for the following brief:
Topic: ${brief.topic}
Target Audience: ${brief.audience}
Content Types: ${brief.contentTypes.join(', ')}
Tone: ${brief.tone}
Preferred Word Count: ${brief.wordCount}

Please generate:
1. A blog post with the specified tone and word count
2. Social media posts for relevant platforms
3. SEO keyword analysis with search volumes and difficulty
4. Marketing graphics and visuals

Return a complete marketing package with all sections.`

      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)

      if (result.success) {
        const { parsed, artifactFiles } = parseAgentResponse(result)
        setProgressValue(100)
        setGenerationStep(GENERATION_STEPS.length - 1)

        setCampaigns(prev => prev.map(c =>
          c.id === campaignId
            ? { ...c, status: 'Complete' as const, response: parsed, artifactFiles }
            : c
        ))
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Generation failed. Please try again.')
        setCampaigns(prev => prev.map(c =>
          c.id === campaignId ? { ...c, status: 'Draft' as const } : c
        ))
      }
    } catch (err) {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [brief])

  const handleDeleteCampaign = useCallback((id: string) => {
    setCampaigns(prev => {
      const updated = prev.filter(c => c.id !== id)
      if (updated.length === 0) {
        localStorage.removeItem('marketing-campaigns')
      }
      return updated
    })
    if (activeCampaignId === id) {
      setActiveCampaignId(null)
    }
  }, [activeCampaignId])

  // Fill sample data into brief when sample mode on
  useEffect(() => {
    if (sampleMode) {
      setBrief({
        topic: 'AI-Powered Productivity Tools for Remote Teams',
        audience: 'Tech Enthusiasts',
        contentTypes: ['Blog', 'Social Media', 'Email'],
        tone: 'Professional',
        wordCount: 1200,
      })
    }
  }, [sampleMode])

  return (
    <div className="min-h-screen font-sans" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)', letterSpacing: '-0.01em', lineHeight: '1.55' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-[16px] bg-white/60 border-b border-white/20">
        <div className="flex items-center justify-between px-4 md:px-6 h-14">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="md:hidden h-8 w-8 p-0" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <FiMenu className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <FiLayers className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-foreground tracking-tight">Marketing Team Hub</h1>
                <p className="text-[10px] text-muted-foreground leading-none">AI-Powered Campaign Engine</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
            <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-56px)]">
        {/* Left Sidebar - Campaign History */}
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative z-40 md:z-auto w-72 md:w-64 lg:w-72 h-[calc(100vh-56px)] border-r border-border/50 backdrop-blur-[16px] bg-white/50 transition-transform duration-300 flex flex-col`}>
          <div className="p-3">
            <Button onClick={handleNewCampaign} className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-md shadow-orange-500/20 h-9 text-sm" disabled={isGenerating}>
              <FiPlus className="w-4 h-4 mr-2" /> New Campaign
            </Button>
          </div>
          <Separator />
          <div className="px-3 py-2">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Campaigns</p>
          </div>
          <ScrollArea className="flex-1 px-2">
            {campaigns.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <FiClock className="w-6 h-6 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No campaigns yet</p>
              </div>
            ) : (
              <div className="space-y-1 pb-4">
                {campaigns.map(campaign => (
                  <div
                    key={campaign.id}
                    className={`group relative rounded-[0.875rem] p-3 cursor-pointer transition-all duration-200 ${activeCampaignId === campaign.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-white/60 border border-transparent'}`}
                    onClick={() => { setActiveCampaignId(campaign.id); setResultTab('content') }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">{campaign.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{campaign.date}</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Badge variant={campaign.status === 'Complete' ? 'default' : 'secondary'} className={`text-[10px] px-1.5 py-0 h-5 ${campaign.status === 'Complete' ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}`}>
                          {campaign.status}
                        </Badge>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => { e.stopPropagation(); handleDeleteCampaign(campaign.id) }}>
                          <FiX className="w-3 h-3 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Agent Info */}
          <div className="border-t border-border/50 p-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Agent Team</p>
            <div className="space-y-1.5">
              {AGENTS.map(agent => (
                <div key={agent.id} className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === MANAGER_AGENT_ID ? (agent.id === MANAGER_AGENT_ID ? 'bg-orange-500 animate-pulse' : 'bg-orange-300 animate-pulse') : 'bg-green-400'}`} />
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-foreground truncate">{agent.name}</p>
                    <p className="text-[9px] text-muted-foreground truncate">{agent.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/20 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Workspace */}
        <main className="flex-1 flex min-w-0">
          {/* Brief Form Column */}
          <div className="w-full md:w-[380px] lg:w-[420px] flex-shrink-0 border-r border-border/50 overflow-y-auto">
            <ScrollArea className="h-[calc(100vh-56px)]">
              <div className="p-5 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-foreground">Campaign Brief</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Define your marketing campaign parameters</p>
                </div>

                {/* Topic */}
                <div className="space-y-1.5">
                  <Label htmlFor="topic" className="text-xs font-medium">Campaign Topic</Label>
                  <Input
                    id="topic"
                    placeholder="Enter your campaign topic or product..."
                    value={brief.topic}
                    onChange={(e) => setBrief(prev => ({ ...prev, topic: e.target.value }))}
                    className="bg-white/60 border-border/60 h-10"
                    disabled={isGenerating}
                  />
                </div>

                {/* Target Audience */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Target Audience</Label>
                  <Select value={brief.audience} onValueChange={(val) => setBrief(prev => ({ ...prev, audience: val }))} disabled={isGenerating}>
                    <SelectTrigger className="bg-white/60 border-border/60 h-10">
                      <SelectValue placeholder="Select audience" />
                    </SelectTrigger>
                    <SelectContent>
                      {AUDIENCES.map(a => (
                        <SelectItem key={a} value={a}>{a}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Content Types */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Content Types</Label>
                  <div className="flex flex-wrap gap-3">
                    {['Blog', 'Social Media', 'Email'].map(type => (
                      <label key={type} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={brief.contentTypes.includes(type)}
                          onCheckedChange={() => handleContentTypeToggle(type)}
                          disabled={isGenerating}
                        />
                        <span className="text-sm text-foreground">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Tone */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Tone</Label>
                  <RadioGroup value={brief.tone} onValueChange={(val) => setBrief(prev => ({ ...prev, tone: val }))} className="flex gap-4" disabled={isGenerating}>
                    {['Professional', 'Casual', 'Bold'].map(tone => (
                      <label key={tone} className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value={tone} />
                        <span className="text-sm text-foreground">{tone}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                {/* Word Count */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium">Word Count</Label>
                    <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-2 py-0.5 rounded">{brief.wordCount}</span>
                  </div>
                  <Slider
                    min={300}
                    max={2000}
                    step={50}
                    value={[brief.wordCount]}
                    onValueChange={([val]) => setBrief(prev => ({ ...prev, wordCount: val }))}
                    disabled={isGenerating}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>300</span>
                    <span>2000</span>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-[0.875rem] text-sm text-destructive">
                    <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !brief.topic.trim()}
                  className="w-full h-11 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25 font-semibold text-sm"
                >
                  {isGenerating ? (
                    <>
                      <FiRefreshCw className="w-4 h-4 mr-2 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <FiSend className="w-4 h-4 mr-2" /> Generate Marketing Package
                    </>
                  )}
                </Button>

                {/* Step Indicator */}
                {isGenerating && (
                  <GlassCard className="p-4">
                    <div className="mb-3">
                      <Progress value={progressValue} className="h-1.5" />
                    </div>
                    <StepIndicator steps={GENERATION_STEPS} currentStep={generationStep} isActive={isGenerating} />
                  </GlassCard>
                )}

                {/* Action Bar */}
                {displayResponse && !isGenerating && (
                  <div className="flex items-center gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => {
                      try {
                        const data = JSON.stringify(displayResponse, null, 2)
                        const blob = new Blob([data], { type: 'application/json' })
                        const url = URL.createObjectURL(blob)
                        const a = document.createElement('a')
                        a.href = url
                        a.download = `campaign-${activeCampaign?.title ?? 'export'}.json`
                        a.click()
                        URL.revokeObjectURL(url)
                      } catch { /* ignore */ }
                    }}>
                      <FiDownload className="w-3 h-3 mr-1" /> Export All
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => {
                      if (activeCampaign) {
                        setCampaigns(prev => prev.map(c =>
                          c.id === activeCampaign.id ? { ...c, status: 'Draft' as const } : c
                        ))
                      }
                    }}>
                      <FiEdit3 className="w-3 h-3 mr-1" /> Save Draft
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => {
                      if (activeCampaign) {
                        setBrief(activeCampaign.brief)
                      }
                    }}>
                      <FiRefreshCw className="w-3 h-3 mr-1" /> Refine
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Right Panel - Results */}
          <div className="hidden md:flex flex-1 flex-col min-w-0">
            {displayResponse ? (
              <div className="flex-1 flex flex-col">
                <div className="px-5 pt-5 pb-0">
                  <Tabs value={resultTab} onValueChange={setResultTab}>
                    <TabsList className="w-full justify-start bg-white/50 border border-border/50 h-10">
                      <TabsTrigger value="content" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <FiFileText className="w-3.5 h-3.5" /> Content
                      </TabsTrigger>
                      <TabsTrigger value="seo" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <FiSearch className="w-3.5 h-3.5" /> SEO Analysis
                      </TabsTrigger>
                      <TabsTrigger value="graphics" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <FiImage className="w-3.5 h-3.5" /> Graphics
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="flex-1 px-5 pt-4">
                  {resultTab === 'content' && <ContentTab data={displayResponse} response={displayResponse} />}
                  {resultTab === 'seo' && <SEOTab data={displayResponse} />}
                  {resultTab === 'graphics' && <GraphicsTab data={displayResponse} artifactFiles={displayArtifacts} />}
                </div>
              </div>
            ) : isGenerating ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <FiRefreshCw className="w-7 h-7 text-primary animate-spin" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Generating Your Campaign</h3>
                <p className="text-sm text-muted-foreground text-center max-w-sm">Our AI team is working on your marketing package. This may take a moment...</p>
                <div className="w-64 mt-6">
                  <Progress value={progressValue} className="h-1.5" />
                </div>
              </div>
            ) : (
              <EmptyResults />
            )}
          </div>
        </main>
      </div>

      {/* Mobile Results - shown below form on small screens */}
      {displayResponse && (
        <div className="md:hidden p-4">
          <GlassCard className="p-4">
            <Tabs value={resultTab} onValueChange={setResultTab}>
              <TabsList className="w-full justify-start bg-white/50 border border-border/50 h-10 mb-4">
                <TabsTrigger value="content" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <FiFileText className="w-3.5 h-3.5" /> Content
                </TabsTrigger>
                <TabsTrigger value="seo" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <FiSearch className="w-3.5 h-3.5" /> SEO
                </TabsTrigger>
                <TabsTrigger value="graphics" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <FiImage className="w-3.5 h-3.5" /> Graphics
                </TabsTrigger>
              </TabsList>
              <TabsContent value="content">
                <ContentTab data={displayResponse} response={displayResponse} />
              </TabsContent>
              <TabsContent value="seo">
                <SEOTab data={displayResponse} />
              </TabsContent>
              <TabsContent value="graphics">
                <GraphicsTab data={displayResponse} artifactFiles={displayArtifacts} />
              </TabsContent>
            </Tabs>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
