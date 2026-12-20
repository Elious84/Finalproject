import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import loadingSvg from "../assets/loading.svg";
import photo1 from "../assets/d1.png";
import photo2 from "../assets/d2.png";
import CardNav from "../components/CardNav";
import StartConversationModal from "../components/StartConversationModal";
import { getStartupById } from "../services/startupService";
import Footer from "../sections/Footer";
import { mockCurrentUser } from "../data/mockData";

// Real photos (Unsplash via picsum.photos), chosen per sector. Falls back to local images if offline.
const SECTOR_PHOTOS = {
	Sustainability: [10, 17, 28, 55, 107, 159],
	HealthTech: [7, 20, 42, 113, 4, 8],
	FinTech: [3, 26, 7, 60, 9, 5],
	EdTech: [24, 20, 1, 9, 42, 2],
	SaaS: [0, 5, 48, 60, 119, 6],
	AI: [48, 60, 0, 119, 96, 2],
	DeepTech: [36, 60, 119, 96, 48, 26],
	IoT: [36, 85, 107, 96, 60, 98],
	Logistics: [88, 155, 69, 57, 22, 43],
	Blockchain: [26, 36, 60, 3, 119, 5],
};
const photoUrls = (sector, id) => {
	const pool = SECTOR_PHOTOS[sector] || [0, 1, 2, 5, 6, 8];
	const start = Number(id) || 0;
	return [0, 1, 2, 3].map((i) => `https://picsum.photos/id/${pool[(start + i) % pool.length]}/800/450`);
};

const Project = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const [project, setProject] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [currentUser, setCurrentUser] = useState(null);

	// Modal state
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedFounder, setSelectedFounder] = useState(null);

	useEffect(() => {
		// Get current user
		const user = localStorage.getItem('user');
		if (user) {
			try {
				setCurrentUser(JSON.parse(user));
			} catch (error) {
				console.error('Error parsing user data:', error);
			}
		} else if (process.env.NODE_ENV === 'development') {
			// Use mock user in development
			setCurrentUser(mockCurrentUser);
		}

		let isMounted = true;
		setIsLoading(true);
		setError(null);

		const startupId = Number(id) || 1;

		(async () => {
			try {
				const data = await getStartupById(startupId);

				// Map service data to UI expectations
				const mapped = {
					id: data.id ?? startupId,
					jebId: data.jebId,
					name: data.name ?? "",
					description: data.description ?? "",
					created_at: data.createdAt ?? null,
					legal_status: data.legalStatus ?? "",
					project_status: data.projectStatus ?? "",
					maturity: data.maturity ?? "",
					sector: data.sector ?? "",
					needs: data.needs ?? "",
					address: data.address ?? "",
					email: data.email ?? "",
					phone: data.phone ?? "",
					website_url: data.website ?? "",
					social_media_url: data.socialMedia ?? "",
					founders: data.founders ?? [],
				};

				if (!isMounted) return;
				setProject(mapped);
				setIsLoading(false);
			} catch (e) {
				if (!isMounted) return;
				setError(e.message || "Failed to load project");
				setIsLoading(false);
			}
		})();

		return () => {
			isMounted = false;
		};
	}, [id]);

	// Set document title based on project/company name
	useEffect(() => {
		if (project?.name) {
			document.title = `${project.name} - JEB Incubator`;
		} else {
			document.title = "Project - JEB Incubator";
		}
	}, [project?.name]);

	const getMaturityStage = (value) => {
		if (!value) return 0;
		const s = String(value).toLowerCase().replace(/[^a-z]/g, "");
		// Normalized matches without spaces/dashes
		if (s === "idea") return 1;
		if (s === "prototype" || s === "poC" || s === "poc") return 2;
		if (s === "mvp") return 3;
		if (s === "productmarketfit" || s === "pmf") return 4;
		return 0;
	};

	const handleContactFounder = (founder) => {
		if (!currentUser) {
			// Redirect to login if not authenticated (only in production)
			if (process.env.NODE_ENV !== 'development') {
				navigate('/login');
				return;
			}
			// In development, use mock user
			setCurrentUser(mockCurrentUser);
		}
		setSelectedFounder(founder);
		setIsModalOpen(true);
	};

	const handleConversationStarted = (conversation) => {
		// Redirect to messages page with the new conversation
		navigate(`/messages?conversation=${conversation.id}`);
	};

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<img src={loadingSvg} alt="Loading" className="h-24 w-24 animate-pulse" />
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="max-w-md mx-auto text-center">
					<div className="bg-red-50 border border-red-200 rounded-lg p-6">
						<h2 className="text-xl font-semibold text-red-800 mb-2">
							Startup introuvable
						</h2>
						<p className="text-red-600 mb-4">
							La startup que vous recherchez n'existe pas ou a été supprimée.
						</p>
						<button
							onClick={() => navigate('/projects')}
							className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
						>
							Retour au catalogue
						</button>
					</div>
				</div>
			</div>
		);
	}

	if (!project) {
		return null;
	}

	const {
		id: projectId,
		name,
		legal_status,
		address,
		email,
		phone,
		created_at,
		description,
		website_url,
		social_media_url,
		project_status,
		needs,
		sector,
		maturity,
		founders,
	} = project || {};

	const maturityStage = getMaturityStage(maturity);

	return (
		<div className="bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
		<CardNav
                logo="JEB"
                logoAlt="JEB"
                baseColor="#fff"
                menuColor="#000"
                buttonBgColor="#C174F2"
                buttonTextColor="#fff"
                ease="power3.out"
                fixed={true}
            />
		<div className="max-w-6xl mx-auto px-4 py-10 pt-24">
			<div className="mb-8">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div>
						<h1 className="text-4xl font-bold tracking-tight">{name || "Project"}</h1>
						<div className="mt-3 flex flex-wrap items-center gap-2">
							{project_status && (
								<span className="inline-flex items-center rounded-full bg-[#C174F2]/10 px-3 py-1 text-sm font-medium text-[#C174F2] ring-1 ring-[#C174F2]/30">
									{project_status}
								</span>
							)}
							{maturity && (
								<span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
									{maturity}
								</span>
							)}
							{sector && (
								<span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-sm font-medium text-purple-700 ring-1 ring-purple-200">
									{sector}
								</span>
							)}
							{legal_status && (
								<span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 ring-1 ring-gray-300">
									{legal_status}
								</span>
							)}
						</div>
					</div>
				</div>
			</div>

			{/* Content grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Left column */}
				<div className="lg:col-span-2 space-y-6">
					{/* Description card */}
					<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
						<div className="p-5">
							<h2 className="text-lg font-semibold mb-2">About</h2>
							<p className="text-gray-700 leading-relaxed">
								{description || "No description provided yet."}
							</p>
						</div>
						<div className="border-t border-gray-100 p-5 text-sm text-gray-500">
							Created {created_at ? new Date(created_at).toLocaleDateString() : "—"}
						</div>
					</div>

					{/* Photos card */}
					<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
						<div className="p-5">
							<h2 className="text-lg font-semibold mb-3">Photos</h2>
							<div className="grid grid-cols-2 gap-3">
								{photoUrls(sector, id).map((src, i) => (
									<img
										key={src}
										src={src}
										alt={`Project photo ${i + 1}`}
										loading="lazy"
										onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = i % 3 ? photo2 : photo1; }}
										className="aspect-video w-full object-cover rounded-lg bg-gray-100"
									/>
								))}
							</div>
						</div>
					</div>

					{/* Needs card */}
					<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
						<div className="p-5">
							<h2 className="text-lg font-semibold mb-2">Current needs</h2>
							<p className="text-gray-700">{needs || "—"}</p>
						</div>
					</div>
				</div>

				{/* Right column */}
				<div className="space-y-6">
					{/* Segmented maturity bar */}
					<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
						<div className="p-5">
							<h2 className="text-lg font-semibold mb-1">Maturity</h2>
							<p className="text-sm text-gray-600 mb-3">{maturity || "—"}</p>
							<div className="flex h-2 w-full overflow-hidden rounded-full">
								<div className={`${maturityStage >= 1 ? 'bg-[#C174F2]' : 'bg-gray-200'} flex-1`}></div>
								<div className={`${maturityStage >= 2 ? 'bg-[#C174F2]' : 'bg-gray-200'} mx-0.5 flex-1`}></div>
								<div className={`${maturityStage >= 3 ? 'bg-[#C174F2]' : 'bg-gray-200'} mx-0.5 flex-1`}></div>
								<div className={`${maturityStage >= 4 ? 'bg-[#C174F2]' : 'bg-gray-200'} flex-1`}></div>
							</div>
							<div className="mt-2 grid grid-cols-4 text-xs text-gray-500">
								<span>Idea</span>
								<span className="text-center">Prototype</span>
								<span className="text-center">MVP</span>
								<span className="text-right">Product-Market-Fit</span>
							</div>
						</div>
					</div>

					{/* Contact card */}
					<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
						<div className="p-5">
							<h2 className="text-lg font-semibold mb-3">Contact</h2>
							<ul className="space-y-2 text-gray-700">
								<li><span className="text-gray-500">ID:</span> <span className="font-medium">{projectId}</span></li>
								{address && <li><span className="text-gray-500">Address:</span> {address}</li>}
								{email && (
									<li><span className="text-gray-500">Email:</span> <a href={`mailto:${email}`} className="text-[#C174F2] hover:underline">{email}</a></li>
								)}
								{phone && (
									<li><span className="text-gray-500">Phone:</span> <a href={`tel:${phone}`} className="text-[#C174F2] hover:underline">{phone}</a></li>
								)}
							</ul>
						</div>
					</div>

					{/* Links card */}
					<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
						<div className="p-5">
							<h2 className="text-lg font-semibold mb-3">Links</h2>
							<ul className="space-y-2">
								{website_url && (
									<li>
										<a href={website_url} target="_blank" rel="noreferrer" className="text-[#C174F2] hover:underline break-all">Website</a>
									</li>
								)}
								{social_media_url && (
									<li>
										<a href={social_media_url} target="_blank" rel="noreferrer" className="text-[#C174F2] hover:underline break-all">Social media</a>
									</li>
								)}
								{!website_url && !social_media_url && <li className="text-gray-700">—</li>}
							</ul>
						</div>
					</div>

					{/* Founders card */}
					{Array.isArray(founders) && (
						<div className="rounded-xl border border-gray-200 bg-white shadow-sm">
							<div className="p-5">
								<h2 className="text-lg font-semibold mb-3">Founders</h2>
								{founders.length > 0 ? (
									<ul className="space-y-3">
										{founders.map((f, idx) => (
											<li key={idx} className="flex items-start justify-between gap-4">
												<div>
													<p className="font-medium">{f?.name || `Founder ${idx + 1}`}</p>
													{f?.role && <p className="text-sm text-gray-500">{f.role}</p>}
												</div>
												<div className="flex space-x-2">
													{f?.linkedin && (
														<a href={f.linkedin} target="_blank" rel="noreferrer" className="text-[#C174F2] hover:underline text-sm">LinkedIn</a>
													)}
													{f?.id && (
														<button
															onClick={() => handleContactFounder(f)}
															className="text-[#C174F2] hover:text-[#CB90F1] hover:underline text-sm transition-colors"
														>
															Contacter
														</button>
													)}
												</div>
											</li>
										))}
									</ul>
								) : (
									<p className="text-gray-700">—</p>
								)}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>

		{/* Start Conversation Modal */}
		<StartConversationModal
			isOpen={isModalOpen}
			onClose={() => setIsModalOpen(false)}
			founder={selectedFounder}
			onConversationStarted={handleConversationStarted}
		/>

		<Footer />
		</div>
	);
};

export default Project;