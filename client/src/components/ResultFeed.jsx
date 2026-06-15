import VideoList from "../components/VideoList";
import ArticleList from "../components/ArticleList";
import CourseList from "../components/CourseList";

const ResultFeed = ({
  results,
  onLoadMoreVideos,
  onLoadMoreArticles,
  onLoadMoreCourses,
  canLoadMore,
  totalCount,
}) => {
  const hasVideos = results?.videos?.length > 0;
  const hasArticles = results?.articles?.length > 0;
  const hasCourses = results?.courses?.length > 0;

  return (
    <div className="space-y-6">
      {/* Search Stats Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-slate-50 border border-slate-200/80">
        <span className="text-xs font-bold text-slate-500">
          <i className="bi bi-info-circle-fill text-blue-800 mr-1.5"></i>
          Resources are displayed side-by-side in columns for concurrent learning.
        </span>
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 bg-white border border-slate-200 px-3 py-1 rounded-xl">
          Total: {totalCount || 0} items
        </span>
      </div>

      {/* Side-by-side 3 Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Column 1: Video Lessons */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-red-100 bg-gradient-to-br from-red-500 to-rose-600 p-4 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-white/20 p-2">
                  <i className="bi bi-play-circle-fill text-white"></i>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest leading-none">Video Lessons</h3>
                  <p className="text-[9px] text-red-100 font-semibold mt-1">Sourced from YouTube</p>
                </div>
              </div>
              <span className="text-[10px] font-black bg-white/20 px-2 py-0.5 rounded-lg">
                {results?.videos?.length || 0}
              </span>
            </div>
          </div>
          {hasVideos ? (
            <VideoList
              videos={results.videos}
              onLoadMore={onLoadMoreVideos}
              canLoadMore={canLoadMore?.videos}
            />
          ) : (
            <EmptyColumnState icon="bi-camera-video-off" label="No Video Lessons Found" />
          )}
        </div>

        {/* Column 2: Academic Articles */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-700 to-indigo-800 p-4 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-white/20 p-2">
                  <i className="bi bi-journal-bookmark-fill text-white"></i>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest leading-none">Articles & Docs</h3>
                  <p className="text-[9px] text-blue-100 font-semibold mt-1">Research papers & tutorials</p>
                </div>
              </div>
              <span className="text-[10px] font-black bg-white/20 px-2 py-0.5 rounded-lg">
                {results?.articles?.length || 0}
              </span>
            </div>
          </div>
          {hasArticles ? (
            <ArticleList
              articles={results.articles}
              onLoadMore={onLoadMoreArticles}
              canLoadMore={canLoadMore?.articles}
            />
          ) : (
            <EmptyColumnState icon="bi-journal-x" label="No Articles Found" />
          )}
        </div>

        {/* Column 3: Specialized Courses */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-700 to-purple-800 p-4 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-white/20 p-2">
                  <i className="bi bi-mortarboard-fill text-white"></i>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest leading-none">Structured Courses</h3>
                  <p className="text-[9px] text-violet-100 font-semibold mt-1">MOOC platforms & paths</p>
                </div>
              </div>
              <span className="text-[10px] font-black bg-white/20 px-2 py-0.5 rounded-lg">
                {results?.courses?.length || 0}
              </span>
            </div>
          </div>
          {hasCourses ? (
            <CourseList
              courses={results.courses}
              onLoadMore={onLoadMoreCourses}
              canLoadMore={canLoadMore?.courses}
            />
          ) : (
            <EmptyColumnState icon="bi-slash-circle" label="No Courses Found" />
          )}
        </div>

      </div>
    </div>
  );
};

const EmptyColumnState = ({ icon, label }) => (
  <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center">
    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-slate-400 border border-slate-100">
      <i className={`bi ${icon} bi-md`}></i>
    </div>
    <p className="text-[10px] font-black uppercase tracking-wider text-slate-450">{label}</p>
  </div>
);

export default ResultFeed;
