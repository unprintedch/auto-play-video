
/**
 * Auto Play Video - Frontend Script
 * 
 * This script uses the Intersection Observer API to detect when video elements
 * enter or leave a configurable zone of the viewport and controls playback accordingly.
 * It also handles smooth overlay fade-in/out effects based on the viewport position.
 */

document.addEventListener( 'DOMContentLoaded', function() {
	const videos = document.querySelectorAll( '[data-auto-play-video="true"]' );

	if ( videos.length === 0 ) {
		return;
	}

	// Create an observer for each video with its own viewport zone setting
	videos.forEach( ( video ) => {
		const container = video.closest( '.auto-play-video-container' );

		// Get the viewport zone value from the data attribute (default to 30 if not set)
		const viewportZone = parseInt( video.getAttribute( 'data-viewport-zone' ) || '30', 10 );
		const overlayOpacity = parseInt( video.getAttribute( 'data-overlay-opacity' ) || '50', 10 );
		const playOnHover = video.getAttribute( 'data-play-on-hover' ) === 'true';
		
		// Find the overlay element (it's the next sibling)
		const overlay = video.parentElement.querySelector( '.auto-play-video-overlay' );
		
		if ( ! overlay ) {
			return;
		}
		
		// Set initial overlay state to visible
		overlay.style.opacity = overlayOpacity / 100;

		if ( playOnHover ) {
			if ( ! container ) {
				return;
			}

			container.addEventListener( 'mouseenter', () => {
				overlay.style.opacity = '0';
				const playPromise = video.play();
				if ( playPromise !== undefined ) {
					playPromise.catch( () => {} );
				}
			} );

			container.addEventListener( 'mouseleave', () => {
				overlay.style.opacity = overlayOpacity / 100;
				video.pause();
			} );

			return;
		}
		
		// Configuration for the viewport zone detection
		// The rootMargin creates a zone based on the viewportZone value
		// For example, viewportZone=30 means -30% from top and bottom = middle 40% zone
		// viewportZone=0 means the entire viewport (100% zone)
		// viewportZone=45 means -45% from top and bottom = middle 10% zone
		const observerOptions = {
			root: null,
			rootMargin: `-${viewportZone}% 0px -${viewportZone}% 0px`,
			threshold: 0,
		};

		// Callback function that handles video play/pause and overlay effects
		const handleIntersection = ( entries ) => {
			entries.forEach( ( entry ) => {
				const currentVideo = entry.target;
				const currentOverlay = currentVideo.parentElement.querySelector( '.auto-play-video-overlay' );

				if ( entry.isIntersecting ) {
					// Video entered the configured zone - play it and hide overlay
					if ( currentOverlay ) {
						currentOverlay.style.opacity = '0';
					}
					
					const playPromise = currentVideo.play();
					
					// Handle play promise to avoid errors
					if ( playPromise !== undefined ) {
						playPromise.catch( ( error ) => {
							// Auto-play was prevented
							// This is normal behavior, especially on mobile
							console.log( 'Auto-play prevented:', error );
						} );
					}
				} else {
					// Video left the configured zone - pause it and show overlay
					if ( currentOverlay ) {
						const opacity = parseInt( currentVideo.getAttribute( 'data-overlay-opacity' ) || '50', 10 );
						currentOverlay.style.opacity = opacity / 100;
					}
					currentVideo.pause();
				}
			} );
		};

		// Create a separate Intersection Observer for this video
		const observer = new IntersectionObserver( handleIntersection, observerOptions );
		observer.observe( video );
	} );
} );
