
/**
 * Retrieves the translation of text.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-i18n/
 */
import { __ } from '@wordpress/i18n';

/**
 * React hook that is used to mark the block wrapper element.
 * It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */
import { useBlockProps, InspectorControls, MediaUpload, MediaUploadCheck, ColorPalette, InnerBlocks } from '@wordpress/block-editor';
import { PanelBody, ToggleControl, Button, Placeholder, RangeControl } from '@wordpress/components';
import { video as videoIcon } from '@wordpress/icons';

/**
 * Lets webpack process CSS, SASS or SCSS files referenced in JavaScript files.
 * Those files can contain any CSS code that gets applied to the editor.
 *
 * @see https://www.npmjs.com/package/@wordpress/scripts#using-css
 */
import './editor.scss';

/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#edit
 *
 * @return {Element} Element to render.
 */
export default function Edit( { attributes, setAttributes } ) {
	const { videoUrl, videoId, showControls, loop, viewportZone, overlayColor, overlayOpacity, cover, playOnHover } = attributes;
	const blockProps = useBlockProps();
	const overlayTemplate = [
		[ 'core/heading', { level: 2, placeholder: __( 'Add heading...', 'auto-play-video' ) } ],
		[ 'core/paragraph', { placeholder: __( 'Add text...', 'auto-play-video' ) } ],
	];

	const onSelectVideo = ( media ) => {
		setAttributes( {
			videoUrl: media.url,
			videoId: media.id,
		} );
	};

	const onRemoveVideo = () => {
		setAttributes( {
			videoUrl: '',
			videoId: undefined,
		} );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Video Settings', 'auto-play-video' ) }>
					<ToggleControl
						label={ __( 'Show Controls', 'auto-play-video' ) }
						checked={ showControls }
						onChange={ ( value ) => setAttributes( { showControls: value } ) }
						help={ __( 'Display video playback controls', 'auto-play-video' ) }
					/>
					<ToggleControl
						label={ __( 'Loop Video', 'auto-play-video' ) }
						checked={ loop }
						onChange={ ( value ) => setAttributes( { loop: value } ) }
						help={ __( 'Video will restart when it reaches the end', 'auto-play-video' ) }
					/>
					<ToggleControl
						label={ __( 'Cover Mode', 'auto-play-video' ) }
						checked={ cover }
						onChange={ ( value ) => setAttributes( { cover: value } ) }
						help={ __( 'Video fills the container completely while maintaining aspect ratio', 'auto-play-video' ) }
					/>
					<ToggleControl
						label={ __( 'Play On Hover', 'auto-play-video' ) }
						checked={ playOnHover }
						onChange={ ( value ) => setAttributes( { playOnHover: value } ) }
						help={ __( 'When enabled, video plays on mouse hover instead of viewport auto-play.', 'auto-play-video' ) }
					/>
				</PanelBody>
				<PanelBody title={ __( 'Viewport Detection', 'auto-play-video' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Entry/Exit Zone', 'auto-play-video' ) }
						value={ viewportZone }
						onChange={ ( value ) => setAttributes( { viewportZone: value } ) }
						min={ 0 }
						max={ 45 }
						step={ 5 }
						help={ __( 'Control how much of the viewport the video needs to reach before playing. Lower values = earlier playback, higher values = video must be more centered.', 'auto-play-video' ) }
					/>
					<p style={{ fontSize: '12px', color: '#757575', marginTop: '8px' }}>
						{ __( 'Current zone:', 'auto-play-video' ) } { 100 - ( viewportZone * 2 ) }% { __( 'of viewport height', 'auto-play-video' ) }
					</p>
				</PanelBody>
				<PanelBody title={ __( 'Overlay Settings', 'auto-play-video' ) } initialOpen={ false }>
					<p style={{ marginBottom: '12px', fontSize: '13px' }}>
						{ __( 'Overlay Color', 'auto-play-video' ) }
					</p>
					<ColorPalette
						value={ overlayColor }
						onChange={ ( value ) => setAttributes( { overlayColor: value || '#000000' } ) }
					/>
					<RangeControl
						label={ __( 'Overlay Opacity', 'auto-play-video' ) }
						value={ overlayOpacity }
						onChange={ ( value ) => setAttributes( { overlayOpacity: value } ) }
						min={ 0 }
						max={ 100 }
						step={ 5 }
						help={ __( 'Set the opacity of the overlay when video is outside the viewport zone. 0% = no overlay, 100% = fully opaque.', 'auto-play-video' ) }
					/>
					<div 
						style={{ 
							marginTop: '12px',
							padding: '16px',
							background: overlayColor,
							opacity: overlayOpacity / 100,
							borderRadius: '4px',
							color: '#fff',
							textAlign: 'center',
							fontSize: '12px'
						}}
					>
						{ __( 'Overlay Preview', 'auto-play-video' ) }
					</div>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ ! videoUrl ? (
					<MediaUploadCheck>
						<MediaUpload
							onSelect={ onSelectVideo }
							allowedTypes={ [ 'video' ] }
							value={ videoId }
							render={ ( { open } ) => (
								<Placeholder
									icon={ videoIcon }
									label={ __( 'Auto Play Video', 'auto-play-video' ) }
									instructions={ __( 'Upload a video file or pick one from your media library. The video will automatically play when it enters the middle zone of the viewport.', 'auto-play-video' ) }
								>
									<Button onClick={ open } variant="primary">
										{ __( 'Select Video', 'auto-play-video' ) }
									</Button>
								</Placeholder>
							) }
						/>
					</MediaUploadCheck>
				) : (
					<div className={ `auto-play-video-wrapper ${ cover ? 'auto-play-video-wrapper--cover' : '' }` }>
						<div className={ `auto-play-video-container ${ cover ? 'auto-play-video-container--cover' : '' }` }>
							<video
								src={ videoUrl }
								controls={ showControls }
								loop={ loop }
								muted
								className={ `auto-play-video__video ${ cover ? 'auto-play-video__video--cover' : '' }` }
							/>
							<div
								className="auto-play-video-overlay"
								style={ {
									backgroundColor: overlayColor,
									opacity: overlayOpacity / 100,
								} }
							></div>
							<div className="auto-play-video-content">
								<div className="auto-play-video-content__inner">
									<InnerBlocks
										template={ overlayTemplate }
										templateLock={ false }
										renderAppender={ InnerBlocks.ButtonBlockAppender }
									/>
								</div>
							</div>
						</div>
						<MediaUploadCheck>
							<div className="auto-play-video-controls">
								<MediaUpload
									onSelect={ onSelectVideo }
									allowedTypes={ [ 'video' ] }
									value={ videoId }
									render={ ( { open } ) => (
										<Button onClick={ open } variant="secondary">
											{ __( 'Replace Video', 'auto-play-video' ) }
										</Button>
									) }
								/>
								<Button onClick={ onRemoveVideo } variant="link" isDestructive>
									{ __( 'Remove Video', 'auto-play-video' ) }
								</Button>
							</div>
						</MediaUploadCheck>
					</div>
				) }
			</div>
		</>
	);
}
